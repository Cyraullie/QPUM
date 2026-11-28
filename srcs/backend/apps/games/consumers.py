import json, datetime

import Levenshtein
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.db.models import F
from django.utils import timezone
import os
from apps.games.serializers import GameTeamSerializer, QuestionTimerSerializer
from apps.users.models import User, Team, Member
from apps.questions.models import Question

from .models import Game, GameTeam, QuestionTimer, get_game_leaderboards

# TODO add message when session start to change windows
ADMIN_ACTION_HANDLER = {
    "start": "handle_start_game",
    "next": "handle_next_question",
    "skip": "handle_skip_question",
    "pause": "handle_pause_question",
    "resolve": "handle_resolve_complain",
    "timer": "handle_end_timer",
}

PLAYER_ACTION_HANDLER = {
    "answer": "handle_answer",
    "complain": "handle_complain",
    "get_ready": "handle_get_ready",
}


QUESTION_POINT_VALUE = 20


# --------------------------------------------------------------------------
# Plain synchronous helpers. They are only ever called from inside a
# @database_sync_to_async method (never call a decorated method from here).
# --------------------------------------------------------------------------
def _get_timer(code):
    game = (
        Game.objects.select_related("question_timer__question")
        .filter(code=code)
        .first()
    )

    if game is None:
        return None

    return game.question_timer


#def _get_game_team(code, user=None, username=None):
#    game_teams = GameTeam.objects.filter(game__code=code)
#    if user is not None:
#        return game_teams.filter(team__members=user).first()
#    if username is not None:
#        return game_teams.filter(team__members__username=username).first()
#    return game_teams

def _get_game_team(code, user=None, username=None):
    game_teams = GameTeam.objects.filter(game__code=code)

    # Si un username est fourni, il est prioritaire
    if username is not None:
        return game_teams.filter(
            team__members__username=username
        ).first()

    if user is not None:
        return game_teams.filter(
            team__members=user
        ).first()

    return game_teams


def _user_group(user_id):
    return f"user_{user_id}"


def _game_questions(game):
    return Question.objects.filter(pool__in=game.pools.all()).order_by("pool_id", "id")


def _starts_at_13h30(game):
    if game.start_date is None:
        return False
    local = timezone.localtime(game.start_date)
    return (local.hour, local.minute) == (13, 30)


def _starts_at_15h00(game):
    if game.start_date is None:
        return False
    local = timezone.localtime(game.start_date)
    return (local.hour, local.minute) == (15, 00)


def _best(game_teams, score_of):
    """Highest score; ties broken by team name (same rule as the leaderboard)."""
    return min(
        game_teams,
        key=lambda game_team: (-score_of(game_team), game_team.team.name),
        default=None,
    )


def _current_pool_number(code):
    game = Game.objects.select_related("question_timer__question").get(code=code)

    if not game.question_timer:
        return None

    pool_ids = list(game.pools.order_by("id").values_list("id", flat=True))

    try:
        return pool_ids.index(game.question_timer.question.pool_id) + 1
    except ValueError:
        return None


class SessionConsumer(AsyncWebsocketConsumer):
    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------
    async def connect(self):
        self.code = self.scope["url_route"]["kwargs"]["code"].upper()
        self.group_name = f"room_{self.code}"
        self.admin_group = f"admin_{self.code}"
        self.user = self.scope.get("user")

        if not self.user or not self.user.is_authenticated:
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
            return
        if not check:
            await self.error("You didn't subscribed for that room.")
            await self.close()
            return

        if not await self.is_room_open():
            await self.error("You don't have the autorization to enter this room.")
            await self.close()
            return

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.channel_layer.group_add(_user_group(self.user.id), self.channel_name)
        if self.user.is_superuser or self.user.is_regie:
            await self.channel_layer.group_add(self.admin_group, self.channel_name)

        await self.send(
            text_data=json.dumps({"type": "connected", "message": "connection enabled"})
        )
        await self.send_status()
        await self.send_leaderboard()
        await self.send_ready_team()

        if await self.get_game_status() == "S":
            await self.send_question_informations_to_me()
            await self.send_question_timer_to_me()

    async def disconnect(self, close_code):
        if not hasattr(self, "group_name"):
            return
        await self.channel_layer.group_discard(self.group_name, self.channel_name)
        user = getattr(self, "user", None)
        if user and user.is_authenticated:
            await self.channel_layer.group_discard(
                _user_group(user.id), self.channel_name
            )
            await self.channel_layer.group_discard(self.admin_group, self.channel_name)

    # ------------------------------------------------------------------
    # Outgoing helpers
    # ------------------------------------------------------------------
    async def send_json(self, type_, message):
        await self.send(text_data=json.dumps({"type": type_, "message": message}))

    async def error(self, message: str):
        await self.send_json("error", message)

    async def group_broadcast(self, group, type_, message):
        await self.channel_layer.group_send(
            group,
            {"type": "broadcast", "payload": {"type": type_, "message": message}},
        )

    async def broadcast(self, event):
        payload = event["payload"]
        
        message = payload.get("message")
        
        if payload.get("type") == "leaderboard" and isinstance(message, dict):
            payload = {
                **payload,
                "message": {**message, "team_rank": await self.get_team_rank()},
            }
        await self.send(text_data=json.dumps(payload))

    # async def broadcast(self, event):
    #    """Handler for every group_send: forwards the payload to the client."""
    #    await self.send(text_data=json.dumps(event["payload"]))

    # ------------------------------------------------------------------
    # Incoming
    # ------------------------------------------------------------------

    async def receive(self, text_data):

        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return await self.error("Invalid JSON")

        if not isinstance(data, dict):
            return await self.error("Unknown message type")

        if data.get("type") == "ping":
            await self.send(
                text_data=json.dumps({"type": "pong", "message": "heartbeat"})
            )
            return

        if data.get("type") != "action":
            return await self.error("Unknown message type")

        payload = data.get("payload") or {}
        if not isinstance(payload, dict):
            return await self.error("invalid payload")

        action = await self.get_action(data)
        if not action:
            return

        await action(payload)

    async def get_action(self, data):
        action = data.get("action")
        if not isinstance(action, str):
            await self.error("action isn't a string")
            return None
        if self.user.is_superuser:
            admin_action = ADMIN_ACTION_HANDLER.get(action)
            if not admin_action:
                await self.error(f"{action} is not a valid admin action")
                return None
            return getattr(self, admin_action)

        user_action = PLAYER_ACTION_HANDLER.get(action)
        if not user_action:
            await self.error(f"{action} is not a valid user action")
            return None
        return getattr(self, user_action)

    # ------------------------------------------------------------------
    # Admin actions
    # ------------------------------------------------------------------
    async def handle_start_game(self, payload):
        if not await self.first_question():
            return await self.error("The pool has no question.")
        await self.set_game_status("S")
        await self.send_status()
        await self.reset_complain()
        await self.reset_team_life()
        await self.send_question_informations()
        await self.send_question_timer()
        await self.send_life_all()
        await self.send_leaderboard()

    async def handle_next_question(self, payload):
        if not await self.ensure_started():
            return
        if not await self.is_question_finished():
            return await self.error(
                "Can't pass to the next question, the question is not yet finished."
            )
        if not await self.link_next_question():
            return await self.error("This is the last question.")
        if not self.user.is_superuser and not self.user.is_regie:
            game_team = await database_sync_to_async(
                lambda: GameTeam.objects.filter(
                    game__code=self.code,
                    team__members=self.user,
                ).first()
            )()

            if game_team is None:
                return await self.error("You are not part of this game.")

            if game_team.answered:
                await self.reset_streak()
        await self.reset_complain()
        await self.send_status()
        await self.reset_team_life()
        await self.send_question_informations()
        await self.send_question_timer()
        await self.send_leaderboard()
        await self.send_life_all()

    async def handle_skip_question(self, payload):
        if not await self.ensure_started():
            return

        await self.remove_point()

        if not await self.link_next_question():
            return await self.error("This is the last question.")

        await self.reset_complain()
        await self.reset_team_life()
        await self.send_question_informations()
        await self.send_question_timer()

    async def handle_pause_question(self, payload):
        if not await self.ensure_started():
            return
        if await self.is_paused():
            await self.unpause()
        else:
            await self.pause()
        await self.send_question_timer()

    async def handle_resolve_complain(self, payload):
        username = payload.get("username")
        choice = payload.get("choice")

        if not isinstance(username, str) or not isinstance(choice, str):
            return await self.error("invalid payload")

        player_id = await self.get_player_id(username)
        if player_id is None:
            return await self.error("This user is not in this game.")

        if choice == "accepted":
            await self.give_points(username=username)
            gameteam = await GameTeam.objects.filter(
                game__code=self.code,
                team__members__username=username,
            ).afirst()

            if gameteam is None:
                return await self.error("This team is not in this game.")

            if gameteam.answered:
                return 

            await self.update_score_for_gameteam(gameteam)
            await self.send_leaderboard()

        await self.group_broadcast(
            _user_group(player_id), "response_complain", {"complain": choice}
        )

    async def handle_end_timer(self, payload):
        if not await self.ensure_started():
            return
        if not await self.is_question_finished():
            return await self.error("The question is not yet finished.")
        await self.send_answer()
        if await self.is_last_question():
            await self.group_broadcast(
                self.group_name, "qualify", await self.get_top_unqualified_teams()
            )
            await self.send_leaderboard_all()
            await self.qualify_top(await self.counter_questions_by_pool())
            await self.set_game_status("E")
        await self.send_status()

    # ------------------------------------------------------------------
    # Player actions
    # ------------------------------------------------------------------
    async def handle_answer(self, payload):
        answer = payload.get("answer")

        if not isinstance(answer, str) or not answer.strip():
            return await self.error("invalid payload")

        if not await self.ensure_started():
            return
        
        game_team = await database_sync_to_async(
            lambda: GameTeam.objects.filter(
                game__code=self.code,
                team__members=self.user,
            ).first()
        )()

        if game_team is None:
            return await self.error("You are not part of this game.")

        if game_team.answered:
            return

        if await self.is_question_finished():
            return await self.error("Time is up.")

        if await self.is_paused():
            return await self.error("Question is paused.")

        if await self.get_life() <= 0:
            return await self.send_json("no_life", "Game Over, no more life")

        question = await self.actual_question()

        # Récupérer toutes les réponses acceptées
        correct_answers = await database_sync_to_async(
            lambda: list(question.answers.values_list("answer", flat=True))
        )()

        # Comparer la réponse du joueur avec chaque réponse possible
        player_answer = answer.strip().lower()

        best_ratio = max(
            (
                Levenshtein.ratio(correct_answer.strip().lower(), player_answer)
                for correct_answer in correct_answers
            ),
            default=0,
        )

        if best_ratio >= 0.8:
            await self.give_points()
            await self.update_score()
            await self.send_json("correct", "Correct response !")
        else:
            life = await self.remove_life()
            await self.send_json("incorrect", "Incorrect response...")
            await self.send_life_all()
            if life <= 0:
                await self.send_json("no_life", "Game Over, no more life")


    async def handle_complain(self, payload):
        complain = payload.get("complain")

        if complain not in ("question_false", "answer_right"):
            return await self.error("Invalid complain.")

        game_team = await database_sync_to_async(
            lambda: GameTeam.objects.filter(
                game__code=self.code,
                team__members=self.user,
            ).first()
        )()

        if game_team is None:
            return await self.error("You are not part of this game.")

        if game_team.answered:
            return

        message = {
            "complain": complain,
            "game_team": game_team.id,
            "username": self.user.username,
        }

        if complain == "question_false":
            if not game_team.complain_question:
                return await self.send_json(
                    "message",
                    "You have already complained about the question.",
                )

            await GameTeam.objects.filter(id=game_team.id).aupdate(
                complain_question=False
            )

        else:
            wrong_answers = payload.get("wrong_answers", [])

            if not isinstance(wrong_answers, list) or not all(
                isinstance(answer, str) for answer in wrong_answers
            ):
                return await self.error("Invalid wrong answers.")

            if not game_team.complain_answer:
                return await self.send_json(
                    "message",
                    "You have already complained about the answer.",
                )

            await GameTeam.objects.filter(id=game_team.id).aupdate(
                complain_answer=False
            )

            message["wrong_answers"] = wrong_answers

        await self.group_broadcast(
            self.admin_group,
            "complain",
            message,
        )


    async def handle_get_ready(self, payload):
        await self.be_ready()
        await self.send_leaderboard()
        await self.send_ready_team()

    # ------------------------------------------------------------------
    # Async helpers that talk to the group
    # ------------------------------------------------------------------
    async def ensure_started(self):
        if await self.actual_question() is None:
            await self.error("The game haven't started yet.")
            return False
        return True

    async def send_question_informations(self):
        question = await self.actual_question()
        if not question:
            return
        await self.group_broadcast(
            self.group_name,
            "question",
            {
                "type": question.type,
                "question": question.question,
                "counter_question": await self.counter_questions(),
                "total_questions": await self.total_questions(),
                "actual_question": await self.idx_question(),
            },
        )

    async def send_question_timer(self):
        data = await self.get_timer_data()
        await self.group_broadcast(self.group_name, "timer", data)

    async def send_leaderboard(self):
        leaderboard = await self.get_leaderboard()  # liste seule
        await self.group_broadcast(
            self.group_name,
            "leaderboard",
            {"leaderboard": leaderboard, "team_rank": None},
        )

    async def send_life_all(self):
        game_teams = await self.get_all_game_team_lives()

        for game_team in game_teams:
            for user_id in game_team["user_ids"]:
                await self.group_broadcast(
                    _user_group(user_id),
                    "life",
                    game_team["life"],
                )

    @database_sync_to_async
    def get_all_game_team_lives(self):
        game_teams = (
            GameTeam.objects
            .filter(game__code=self.code)
            .prefetch_related("team__members")
        )

        return [
            {
                "life": game_team.life,
                "user_ids": [
                    user.id for user in game_team.team.members.all()
                ],
            }
            for game_team in game_teams
        ]

    async def send_leaderboard_all(self):
        leaderboard = await self.get_leaderboard_all()  # liste seule
        await self.group_broadcast(
            self.group_name,
            "leaderboard",
            {"leaderboard": leaderboard, "team_rank": None},
        )

    async def send_status(self):
        status = await self.get_game_status()
        await self.group_broadcast(self.group_name, "status", status)

    async def send_answer(self):
        game = await Game.objects.select_related("question_timer").aget(code=self.code)

        timer = game.question_timer
        if timer:
            await self.finalize_timer(timer, game)

        await self.update_all_scores()

        question = await self.actual_question()

        answers = await database_sync_to_async(
            lambda: list(question.answers.values("id", "answer"))
        )()

        await self.group_broadcast(self.group_name, "answer", answers)
        await self.send_leaderboard()

    @database_sync_to_async
    def finalize_timer(self, timer, game):
        timer.finalize(game)

    async def send_ready_team(self):
        ready = await self.get_team_ready()
        await self.group_broadcast(self.group_name, "ready", ready)

    async def send_team_list(self):
        team_list = await self.get_leaderboard()
        await self.group_broadcast(self.group_name, "leaderboard", team_list)

    async def send_question_informations_to_me(self):
        """Current question, sent only to the socket that just connected."""
        question = await self.actual_question()
        if not question:
            return
        await self.send_json(
            "question",
            {
                "type": question.type,
                "question": question.question,
                "counter_question": await self.counter_questions(),
                "total_questions": await self.total_questions(),
                "actual_question": await self.idx_question(),
            },
        )

    async def send_question_timer_to_me(self):
        """Current timer state, sent only to the socket that just connected."""
        if not await self.actual_question():  # no timer yet: nothing to serialize
            return
        await self.send_json("timer", await self.get_timer_data())

    # ------------------------------------------------------------------
    # Database access (each method is self-contained and purely synchronous)
    # ------------------------------------------------------------------
    @database_sync_to_async
    def check_room(self):
        try:
            game = Game.objects.get(code=self.code)
        except Game.DoesNotExist:
            return None
        if self.user.is_superuser or self.user.is_regie:
            return True
        return game.teams.filter(members=self.user).exists()

    @database_sync_to_async
    def is_room_open(self):
        if self.user.is_superuser or self.user.is_regie:
            return True

        game = Game.objects.filter(code=self.code).first()

        if game is None:
            return False

        game_team = _get_game_team(self.code, self.user)

        if game_team is None:
            return False

        return (
            game.status == "O"
            or (game.status == "S" and game_team.is_ready)
        )

    @database_sync_to_async
    def set_game_status(self, status: str):
        Game.objects.filter(code=self.code).update(status=status)

    @database_sync_to_async
    def get_game_status(self):
        return Game.objects.get(code=self.code).status

    @database_sync_to_async
    def be_ready(self):
        game_team = _get_game_team(self.code, self.user)
        game_team.is_ready = True
        game_team.save()

    @database_sync_to_async
    def get_team_ready(self):
        return GameTeam.objects.filter(game__code=self.code, is_ready=True).count()

    @database_sync_to_async
    def get_list_team_ready(self):
        game_team = (
            GameTeam.objects.filter(game__code=self.code)
            .select_related("team")
            .order_by("team__name")
        )
        game_teams = []

        for teams in game_team:
            game_teams.append({"name": teams.team.name, "is_ready": teams.is_ready})

        return game_teams

    @database_sync_to_async
    def get_top_unqualified_teams(self):
        game_teams = (
            GameTeam.objects.filter(game__code=self.code, team__is_qualified=False)
            .select_related("team")
            .order_by("-score", "team__name")[:2]
        )
        return [
            {"team_id": gt.team_id, "name": gt.team.name, "score": gt.score}
            for gt in game_teams
        ]

    @database_sync_to_async
    def qualify_top(self, counter_questions):
        """counter_questions = [total questions pool 1, total questions pool 2]"""
        game = Game.objects.get(code=self.code)
        candidates = list(
            GameTeam.objects.filter(game=game, team__is_qualified=False).select_related(
                "team", "points"
            )
        )

        if _starts_at_13h30(game):
            t_q_pool1 = counter_questions[0]
            t_q_pool2 = counter_questions[1]

            def score_p1(game_team):
                return game_team.points.get_score_p1(t_q_pool1) if t_q_pool1 else 0

            def score_p2(game_team):
                return game_team.points.get_score_p2(t_q_pool2) if t_q_pool2 else 0

            # Classement sur le score 1
            ranking_p1 = sorted(
                candidates, key=lambda gt: (-score_p1(gt), gt.team.name)
            )

            # Classement sur le score 2
            ranking_p2 = sorted(
                candidates, key=lambda gt: (-score_p2(gt), gt.team.name)
            )

            # Récupération du rang de chaque équipe
            ranks_p1 = {gt.pk: rank for rank, gt in enumerate(ranking_p1, start=1)}

            ranks_p2 = {gt.pk: rank for rank, gt in enumerate(ranking_p2, start=1)}

            # Nouveau classement basé sur la moyenne des deux rangs
            new_ranking = sorted(
                candidates,
                key=lambda gt: ((ranks_p1[gt.pk] + ranks_p2[gt.pk]) / 2, gt.team.name),
            )

            # Qualification des 2 meilleures équipes
            winners = new_ranking[:2]
        elif _starts_at_15h00(game):
            t_q_pool1 = counter_questions[0] 
            t_q_pool2 = counter_questions[1]
            
            # a pool with no question gives 0 instead of a division by zero
            def score_p1(game_team):
                return game_team.points.get_score_p1(t_q_pool1) if t_q_pool1 else 0

            def score_p2(game_team):
                return game_team.points.get_score_p2(t_q_pool2) if t_q_pool2 else 0

            first = _best(candidates, score_p1)
            others = [gt for gt in candidates if first and gt.pk != first.pk]
            second = _best(others, score_p2)

            winners = [gt for gt in (first, second) if gt is not None]
        else:
            winners = sorted(candidates, key=lambda gt: (-gt.score, gt.team.name))[:1]

        team_ids = [gt.team_id for gt in winners]
        Team.objects.filter(pk__in=team_ids).update(is_qualified=True)
        return team_ids

    @database_sync_to_async
    def actual_question(self):
        timer = _get_timer(self.code)

        if timer is None:
            return None

        return timer.question

    @database_sync_to_async
    def current_pool_number(self):
        game = Game.objects.select_related("question_timer__question").get(
            code=self.code
        )

        if not game.question_timer:
            return None

        pool_ids = list(game.pools.order_by("id").values_list("id", flat=True))

        try:
            return pool_ids.index(game.question_timer.question.pool_id) + 1
        except ValueError:
            return None

    @database_sync_to_async
    def counter_questions(self):
        game = Game.objects.select_related("question_timer__question").get(
            code=self.code
        )

        if not game.question_timer:
            return 0

        question = game.question_timer.question

        questions = Question.objects.filter(pool_id=question.pool_id).order_by("id")

        question_ids = list(questions.values_list("id", flat=True))

        return question_ids.index(question.id) + 1

    @database_sync_to_async
    def counter_questions_by_pool(self):
        game = (
            Game.objects.select_related("question_timer__question")
            .prefetch_related("pools")
            .get(code=self.code)
        )

        result = {}

        current_question = game.question_timer.question if game.question_timer else None

        for index, pool in enumerate(game.pools.order_by("id"), start=0):
            if current_question is None:
                result[index] = 0
                continue

            if current_question.pool_id != pool.id:
                # Les pools précédentes sont considérées comme terminées.
                if pool.id < current_question.pool_id:
                    result[index] = pool.questions.count()
                else:
                    result[index] = 0
                continue

            questions = pool.questions.order_by("id")
            question_ids = list(questions.values_list("id", flat=True))

            result[index] = (
                question_ids.index(current_question.id) + 1
                if current_question.id in question_ids
                else 0
            )

        return result

    @database_sync_to_async
    def total_questions(self):
        game = Game.objects.select_related("question_timer__question").get(
            code=self.code
        )

        if not game.question_timer:
            return 0

        return Question.objects.filter(
            pool_id=game.question_timer.question.pool_id
        ).count()

    @database_sync_to_async
    def idx_question(self):
        game = Game.objects.select_related("question_timer__question").get(
            code=self.code
        )

        if not game.question_timer:
            return 0

        question = game.question_timer.question

        question_ids = list(
            Question.objects.filter(pool_id=question.pool_id)
            .order_by("id")
            .values_list("id", flat=True)
        )

        return question_ids.index(question.id)

    @database_sync_to_async
    def is_last_question(self):
        game = Game.objects.select_related("question_timer").get(code=self.code)
        timer = game.question_timer
        ids = list(_game_questions(game).values_list("id", flat=True))

        index = ids.index(timer.question_id)
        return index == len(ids) - 1

    @database_sync_to_async
    def first_question(self):
        game = Game.objects.select_related("question_timer").get(code=self.code)
        question = _game_questions(game).first()
        if question is None:
            return False

        timer = game.question_timer or QuestionTimer(question=question)
        timer.question = question
        timer.started_at = timezone.now()
        timer.accumulated_pause = 0
        timer.paused_at = None
        timer.status = QuestionTimer.Status.RUNNING
        timer.save()

        game.question_timer = timer
        game.save(update_fields=["question_timer"])
        return True

    @database_sync_to_async
    def link_next_question(self):
        game = Game.objects.select_related("question_timer").get(code=self.code)
        timer = game.question_timer
        ids = list(_game_questions(game).values_list("id", flat=True))

        index = ids.index(timer.question_id)
        if index + 1 >= len(ids):
            return False

        timer.question_id = ids[index + 1]
        timer.started_at = timezone.now()
        timer.accumulated_pause = 0
        timer.paused_at = None
        timer.status = QuestionTimer.Status.RUNNING
        timer.save()
        return True

    @database_sync_to_async
    def is_paused(self):
        return _get_timer(self.code).status == QuestionTimer.Status.PAUSED

    @database_sync_to_async
    def pause(self):
        timer = _get_timer(self.code)
        timer.paused_at = timezone.now()
        timer.status = QuestionTimer.Status.PAUSED
        timer.save()

    @database_sync_to_async
    def unpause(self):
        timer = _get_timer(self.code)
        pause_duration = (timezone.now() - timer.paused_at).total_seconds()
        timer.accumulated_pause += pause_duration
        timer.paused_at = None
        timer.status = QuestionTimer.Status.RUNNING
        timer.save()

    @database_sync_to_async
    def is_question_finished(self):
        return _get_timer(self.code).remaining_seconds() <= 0

    @database_sync_to_async
    def get_timer_data(self):
        return dict(QuestionTimerSerializer(_get_timer(self.code)).data)

    @database_sync_to_async
    def get_game_team_data(self):
        return dict(GameTeamSerializer(_get_game_team(self.code, self.user)).data)

    @database_sync_to_async
    def get_player_id(self, username):
        in_game = GameTeam.objects.filter(
            game__code=self.code, team__members__username=username
        ).exists()
        if not in_game:
            return None
        return User.objects.values_list("id", flat=True).get(username=username)

    @database_sync_to_async
    def give_points(self, username=None):
        streak_value = {
            0: 1.0,
            1: 1.00,
            2: 1.05,
            3: 1.10,
            4: 1.15,
        }

        game_team = _get_game_team(self.code, self.user, username)

        game = Game.objects.select_related("question_timer__question").get(
            code=self.code
        )

        timer = game.question_timer

        if timer is None:
            return

        pool_number = _current_pool_number(self.code)

        if pool_number not in (1, 2):
            return

        # Première question de la pool 2 : réinitialisation de la streak.
        if pool_number == 2:
            first_question = (
                Question.objects.filter(pool_id=timer.question.pool_id)
                .order_by("id")
                .first()
            )

            if first_question and timer.question_id == first_question.id:
                game_team.streak = 0
                game_team.save(update_fields=["streak"])

        # Enregistre la réponse.
        timer.record_answer(game_team)

        # Calcule les points avec la streak actuelle.
        multiplier = streak_value.get(game_team.streak + 1, 1.15)
        points = QUESTION_POINT_VALUE * multiplier

        if pool_number == 1:
            GameTeam.objects.filter(pk=game_team.pk).update(
                question_answered_pool1=F("question_answered_pool1") + 1,
                streak=F("streak") + 1,
            )
            game_team.points.inc_pool1_score(points)

        elif pool_number == 2:
            GameTeam.objects.filter(pk=game_team.pk).update(
                question_answered_pool2=F("question_answered_pool2") + 1,
                streak=F("streak") + 1,
            )

            game_team.points.inc_pool2_score(points)

    async def update_score(self):
        counter_questions = await self.counter_questions_by_pool()
        await self.update_score_sync(counter_questions)

    @database_sync_to_async
    def update_score_sync(self, counter_questions):
        game_team = _get_game_team(self.code, self.user)

        GameTeam.objects.filter(pk=game_team.pk).update(
            score=(game_team.points.get_points(counter_questions))
        )

    async def update_score_for_gameteam(self, game_team):
        counter_questions = await self.counter_questions_by_pool()
        await self.update_score_for_gameteam_sync(game_team, counter_questions)

    @database_sync_to_async
    def update_score_for_gameteam_sync(self, game_team, counter_questions):
        GameTeam.objects.filter(pk=game_team.pk).update(
            score=(game_team.points.get_points(counter_questions))
        )

    async def update_all_scores(self):
        counter_questions = await self.counter_questions_by_pool()
        await self.update_all_scores_sync(counter_questions)

    @database_sync_to_async
    def update_all_scores_sync(self, counter_questions):
        game = Game.objects.get(code=self.code)

        game_teams = GameTeam.objects.filter(game=game).select_related("points")

        for game_team in game_teams:
            game_team.score = round(game_team.points.get_points(counter_questions))

        GameTeam.objects.bulk_update(game_teams, ["score"])

    @database_sync_to_async
    def remove_point(self):
        pool_number = _current_pool_number(self.code)

        game_teams = GameTeam.objects.filter(
            game__code=self.code, answered=True
        ).select_related("points")

        for game_team in game_teams:
            if pool_number == 1:
                game_team.points.remove_pool1_point()

                game_team.question_answered_pool1 = max(
                    0, game_team.question_answered_pool1 - 1
                )

            elif pool_number == 2:
                game_team.points.remove_pool2_point()

                game_team.question_answered_pool2 = max(
                    0, game_team.question_answered_pool2 - 1
                )

            game_team.streak = max(0, game_team.streak - 1)

        GameTeam.objects.bulk_update(
            game_teams,
            [
                "question_answered_pool1",
                "question_answered_pool2",
                "streak",
            ],
        )

    @database_sync_to_async
    def reset_streak(self):
        game_team = _get_game_team(self.code, self.user)
        GameTeam.objects.filter(pk=game_team.pk).update(streak=0)

    @database_sync_to_async
    def get_life(self):
        return _get_game_team(self.code, self.user).life

    @database_sync_to_async
    def remove_life(self):
        game_team = _get_game_team(self.code, self.user)
        GameTeam.objects.filter(pk=game_team.pk, life__gt=0).update(life=F("life") - 1)
        return GameTeam.objects.values_list("life", flat=True).get(pk=game_team.pk)

    @database_sync_to_async
    def reset_team_life(self):
        GameTeam.objects.filter(game__code=self.code).update(life=4, answered=False)

    @database_sync_to_async
    def reset_complain(self):
        GameTeam.objects.filter(game__code=self.code).update(
            complain_question=True,
            complain_answer=True,
        )

    @database_sync_to_async
    def get_leaderboards(self):
        game = Game.objects.get(code=self.code)

        return get_game_leaderboards(game)

    @database_sync_to_async
    def get_leaderboard(self):
        top_teams = (
            GameTeam.objects.filter(game__code=self.code, team__is_valid=True)
            .order_by("-score", "team__name")
            .values("team__name", "score", "is_ready", "streak")[:10]
        )

        leaderboard = []
        current_rank = 0
        previous_score = None

        for index, game_team in enumerate(top_teams, start=1):
            if game_team["score"] != previous_score:
                current_rank = index
            leaderboard.append(
                {
                    "rank": current_rank,
                    "name": game_team["team__name"],
                    "score": game_team["score"],
                    "is_ready": game_team["is_ready"],
                    "streak": game_team["streak"],
                }
            )
            previous_score = game_team["score"]

        return leaderboard

    @database_sync_to_async
    def get_life(self):
        game_team = GameTeam.objects.filter(
            game__code=self.code,
            team__members=self.user,
        ).first()

        if game_team is None:
            return None

        return game_team.life
        

    @database_sync_to_async
    def get_leaderboard_all(self):
        game = Game.objects.get(code=self.code)

        session_time = None

        if game.start_date:
            local_start = timezone.localtime(game.start_date)
            session_time = (local_start.hour, local_start.minute)

        # Sessions spéciales : 13h30 et 15h
        if session_time in [(13, 30), (15, 0)]:
            leaderboards = get_game_leaderboards(game)

            game_teams = {
                game_team.team_id: game_team
                for game_team in GameTeam.objects.filter(
                    game=game,
                    team__is_valid=True,
                    team__is_qualified=False,
                ).select_related("team", "points")
            }

            # 13h30 : moyenne des rangs
            # 15h : classement général alterné
            teams = (
                leaderboards["average"]
                if session_time == (13, 30)
                else leaderboards["general"]
            )

            leaderboard = []

            for team in teams:
                game_team = game_teams.get(team["team_id"])

                if game_team is None:
                    continue

                if session_time == (13, 30):
                    score = game_team.score
                else:
                    # Score correspondant à la pool
                    if team["pool"] == 1:
                        score = game_team.points.pool1_score
                    else:
                        score = game_team.points.pool2_score

                leaderboard.append({
                    "rank": team["rank"],
                    "name": game_team.team.name,
                    "score": score,
                    "is_ready": game_team.is_ready,
                    "streak": game_team.streak,
                })

            return leaderboard

        # Session classique
        top_teams = (
            GameTeam.objects.filter(
                game=game,
                team__is_valid=True,
                team__is_qualified=False,
            )
            .order_by("-score", "team__name")
            .values("team__name", "score", "is_ready", "streak")
        )

        leaderboard = []
        current_rank = 0
        previous_score = None

        for index, game_team in enumerate(top_teams, start=1):
            if game_team["score"] != previous_score:
                current_rank = index

            leaderboard.append({
                "rank": current_rank,
                "name": game_team["team__name"],
                "score": game_team["score"],
                "is_ready": game_team["is_ready"],
                "streak": game_team["streak"],
            })

            previous_score = game_team["score"]

        return leaderboard

    @database_sync_to_async
    def get_team_rank(self):
        if self.user.is_superuser:
            return None
        game_team = (
            GameTeam.objects.filter(game__code=self.code, team__members=self.user)
            .select_related("team")
            .first()
        )
        if game_team is None:
            return None
        rank = (
            GameTeam.objects.filter(
                game__code=self.code, team__is_valid=True, score__gt=game_team.score
            ).count()
            + 1
        )
        return {
            "name": game_team.team.name,
            "score": game_team.score,
            "rank": rank,
            "is_ready": game_team.is_ready,
            "is_qualified": game_team.team.is_qualified,
            "streak": game_team.streak,
        }
