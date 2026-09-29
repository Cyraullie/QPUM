from channels.generic.websocket import AsyncWebsocketConsumer
from .models import Game, QuestionTimer
from apps.users.models import Member, User
from apps.games.serializers import GameTeamSerializer, QuestionTimerSerializer
from channels.db import database_sync_to_async
from django.utils import timezone
import json
import Levenshtein

ADMIN_ACTION_HANDLER = {
    "start": "handle_start_game",
    "next": "handle_next_question",
    "pause": "handle_pause_question",
    "resolve": "handle_resolve_complain",
    "timer": "handle_end_timer",
}

PLAYER_ACTION_HANDLER = {
    "answer": "handle_answer",
    "complain": "handle_complain",
}


class SessionConsumer(AsyncWebsocketConsumer):
    def question_message(self, event):
        self.send(
            text_data=json.dumps(
                {
                    "message": event["message"],
                }
            )
        )

    async def connect(self):
        self.code = self.scope["url_route"]["kwargs"]["code"]
        self.group_name = f"room_{self.code}"
        self.user = self.scope.get("user")

        if not self.user.is_authenticated:
            await self.close(code=4003)
            return

        if not self.user.email_verified:
            await self.close(code=4003)
            return

        await self.accept()

        check = await self.check_room()

        if check is None:
            await self.error("Game does not exist.")
            await self.close()
        elif not check:
            await self.error("You didn't subscribed for that room.")
            await self.close()

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.channel_layer.group_add(self.user.username, self.channel_name)

        if self.user.is_superuser:
            await self.channel_layer.group_add("admin", self.channel_name)

        await self.send(text_data="connection enabled")

    async def disconnect(self, close_code):
        pass

    async def error(self, message: str):
        await self.send(text_data=json.dumps({"type": "error", "message": message}))

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)

            if data.get("type") != "action":
                return await self.error("Unknown message type")

            action = await self.get_action(text_data)
            if not action:
                return

            payload = data.get("payload", {})

            await action(payload)

        except json.JSONDecodeError:
            await self.send(
                text_data=json.dumps({"type": "error", "message": "Invalid JSON"})
            )

    async def get_action(self, data):
        action = data.get("action")
        if type(action) != str:
            await self.error("action isn't a string")
            return None

        if self.user.is_superuser:
            admin_action = ADMIN_ACTION_HANDLER.get(action)
            if not admin_action:
                await self.error(f"{action} is not a valid admin action")
                return None

            return getattr(self, admin_action)
        else:
            user_action = PLAYER_ACTION_HANDLER.get(action)
            if not user_action:
                await self.error(f"{action} is not a valid user action")
                return None

            return getattr(self, user_action)

    async def handle_start_game(self, payload):
        await self.set_game_status("Start")
        await self.first_question()
        await self.reset_team_life()
        await self.send_question_informations()

    async def handle_next_question(self, payload):
        timer = await self.is_question_finished()
        if not timer:
            self.error(
                "Can't pass to the next question, the question is not yet finished."
            )
            return

        await self.link_next_question()
        await self.reset_team_life()
        await self.send_question_informations()

    async def handle_pause_question(self, payload):
        if await self.is_paused():
            await self.unpause()
            await self.set_question_status(QuestionTimer.Status.RUNNING)
        else:
            await self.pause()
            await self.set_question_status(QuestionTimer.Status.PAUSED)

        await self.send_question_timer()

    async def handle_resolve_complain(self, payload):
        username = payload.get("username")
        choice = payload.get("choice")

        if choice == "accepted":
            await self.give_points(username=username)

        await self.channel_layer.group_send(
            username, {"type": "response_complain", "message": {"complain": choice}}
        )

    async def handle_end_timer(self, payload):
        if not await self.is_question_finished():
            self.error("error is not yet finished.")
            return

        await self.send_anwer()

    async def handle_answer(self, payload):
        answer = payload.get("answer")
        if not answer and type(answer) != str:
            await self.error("invalid payload")
            return

        question = await self.actual_question()
        if not question:
            return

        ratio = Levenshtein.ratio(question, answer)

        if ratio >= 0.9:
            await self.give_points()
            await self.send_leaderboard()
            await self.send("Correct response !")
        else:
            life = await self.remove_life()
            await self.send("Incorrect response...")
            if life == 0:
                await self.send(
                    {"type": "no_life", "message": "Game Over, no more life"}
                )

    async def handle_complain(self, payload):
        complain = payload.get("complain")
        if complain != "question_false" and complain != "answer_right":
            await self.error("No valide complain.")
            return

        game_team = await self.get_game_team()

        await self.channel_layer.group_send(
            "admin",
            {
                "type": "team_complain",
                "message": {
                    "complain": complain,
                    "game_team": GameTeamSerializer(game_team),
                    "username": self.user.username,
                },
            },
        )

    async def send_question_informations(self):
        question = await self.actual_question()
        if not question:
            return

        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "question_message",
                "message": {"type": question.type, "question": question.question},
            },
        )

    @database_sync_to_async
    def give_points(self, username=None):
        game_team = self.get_game_team(username)
        game_team.score += 1
        game_team.save()

    @database_sync_to_async
    def unpause(self):
        question_timer = Game.objects.get(code=self.code).question_timer
        diff = timezone.now - question_timer.paused_at
        question_timer.accumulated_pause = diff.total_second()
        question_timer.save()

    @database_sync_to_async
    def pause(self):
        question_timer = Game.objects.get(code=self.code).question_timer
        question_timer.paused_at = timezone.now()
        question_timer.save()

    @database_sync_to_async
    def is_paused(self):
        game = Game.objects.get(code=self.code)
        return game.question_timer.status == QuestionTimer.Status.PAUSED

    @database_sync_to_async
    def send_question_timer(self):
        game = Game.objects.get(code=self.code)
        self.channel_layer.group_send(
            self.group_name,
            {
                "type": "pause_question",
                "question_timer": QuestionTimerSerializer(game.question_timer),
            },
        )

    @database_sync_to_async
    def send_leaderboard(self):
        game = Game.objects.get(code=self.code)
        top_teams = (
            game.teams.filter(is_valid=True)
            .order_by("-score")
            .values("id", "name", "score")[:10]
        )

        leaderboard = []

        current_rank = 0
        previous_elo = None

        for index, team in enumerate(top_teams, start=1):
            if team["score"] != previous_elo:
                current_rank = index

            leaderboard.append(
                {
                    "rank": current_rank,
                    "name": team["name"],
                    "score": team["score"],
                }
            )

            previous_elo = team["score"]

        self.channel_layer.group_send(
            self.group_name, {"type": "leaderboard", "leaderboard": leaderboard}
        )

    @database_sync_to_async
    def send_answer(self):
        question = self.actual_question()

        self.group_send(self.group_name, {"type": "answer", "answer": question.answer})

    @database_sync_to_async
    def set_question_status(self, status):
        game = Game.objects.get(code=self.code)
        game.question_timer.status = status
        game.save()

    @database_sync_to_async
    def next_question(self):
        game = Game.objects.get(code=self.code)
        question_timer = game.question.timer
        questions = game.pool.questions.all()

        index = questions.index(question_timer.question)
        if index == len(questions):
            self.error("This is the last question.")
            return

        return questions[index + 1]

    @database_sync_to_async
    def link_next_question(self):
        question_timer = Game.objects.get(code=self.code)
        question_timer.accumulated_pause = 0
        question_timer.started_at = timezone.now()
        question_timer.question = self.next_question()
        question_timer.save()

    @database_sync_to_async
    def is_question_finished(self):
        question_timer = Game.objects.get(code=self.code).question_timer
        diff = timezone.now - question_timer.started_at
        rounded = round(diff.total_second())

        elapsed = rounded - question_timer.accumulated_pause
        return elapsed >= question_timer.duration_seconds

    @database_sync_to_async
    def remove_life(self):
        game_team = self.get_game_team()
        game_team.life -= 1
        game_team.save()
        return game_team.life

    @database_sync_to_async
    def reset_team_life(self):
        game_team = self.get_game_team()
        game_team.life = 3
        game_team.save()

    @database_sync_to_async
    def set_game_status(self, status: str):
        game = Game.objects.get(code=self.code)
        game.status = status
        game.save()

    @database_sync_to_async
    def actual_question(self):
        game = Game.objects.get(code=self.code)
        question = game.question_timer.question
        if not question:
            self.error("The game haven't started yet.")
            return None
        return question

    @database_sync_to_async
    def create_question_timer(self):
        return QuestionTimer.objects.create()

    @database_sync_to_async
    def first_question(self):
        game = Game.objects.get(self.code)
        questions = game.pool.questions.all()

        question_timer = self.create_question_timer()
        question_timer.started_at = timezone.now()
        game.question_timer = self.create_question_timer()
        game.question_timer.question = questions[0]
        game.question_timer.status = QuestionTimer.Status.Running

        game.save()

    @database_sync_to_async
    def get_game_team(self, username=None):
        if not username:
            member = Member.objects.filter(user_id=self.user.id)
            return member.team.game_team
        else:
            user = User.objects.filter(username=username)
            return user.member.team.game_team

    @database_sync_to_async
    def check_room(self):
        try:
            game = Game.objects.get(code=self.code)
            for team in game.teams.all():
                for member in team.members.all():
                    if member == self.user:
                        return True
            return False
        except Game.DoesNotExist:
            return None
