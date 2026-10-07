import json
from contextlib import asynccontextmanager
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from django.test import TransactionTestCase, override_settings
from django.urls import re_path
from django.utils import timezone

from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator

from apps.games.consumers import SessionConsumer
from apps.games.models import Game, GameTeam, QuestionTimer
from apps.questions.models import Pool, Question
from apps.users.models import Member, Team

User = get_user_model()

GAME_CODE = "ABC123"
TEST_CHANNEL_LAYERS = {
    "default": {"BACKEND": "channels.layers.InMemoryChannelLayer"},
}

OPEN_STATUS = "O"
START_STATUS = "S"
CLOSED_STATUS = "C"

application = URLRouter(
    [re_path(r"ws/session/(?P<code>\w+)/$", SessionConsumer.as_asgi())]
)


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------
def build_communicator(code, user=None):
    communicator = WebsocketCommunicator(application, f"/ws/session/{code}/")
    communicator.scope["user"] = user or AnonymousUser()
    communicator.scope["url_route"] = {"kwargs": {"code": code}}
    return communicator


_room_sockets = {}  # code -> communicators currently connected to that room


@asynccontextmanager
async def open_socket(user, code=GAME_CODE):
    """Connect, consume the greeting and the team_list broadcast(s) of the join."""
    communicator = build_communicator(code, user)
    connected, _ = await communicator.connect()
    assert connected, "the connection was refused"
    try:
        greeting = await recv(communicator)
        assert greeting == {"type": "connected", "message": "connection enabled"}, (
            f"unexpected greeting: {greeting}"
        )

        # the newcomer gets the team list...
        message = await recv(communicator)
        assert message["type"] == "team_list", message
        communicator.team_list = message["message"]

        # ...and so does everybody already in the room
        room = _room_sockets.setdefault(code, [])
        for other in room:
            broadcast = await recv(other)
            assert broadcast["type"] == "team_list", broadcast
            other.team_list = broadcast["message"]

        room.append(communicator)
        try:
            yield communicator
        finally:
            room.remove(communicator)
    finally:
        await communicator.disconnect()


async def recv_type(communicator, type_):
    """Next message of the given type, skipping the others."""
    while True:
        message = await recv(communicator)
        if message["type"] == type_:
            return message


async def recv_skip_team_list(communicator):
    """Next message that isn't a team_list broadcast."""
    while True:
        message = await recv(communicator)
        if message["type"] != "team_list":
            return message


async def send_action(communicator, action, **payload):
    await communicator.send_to(
        text_data=json.dumps({"type": "action", "action": action, "payload": payload})
    )


async def recv(communicator):
    return json.loads(await communicator.receive_from())


async def collect(communicator, count):
    """Read `count` messages (order isn't guaranteed between direct sends and
    group broadcasts, so compare by type)."""
    return [await recv(communicator) for _ in range(count)]


def make_user(username, **extra):
    user = User.objects.create_user(
        username=username, email=f"{username}@example.com", password="pw"
    )
    user.email_verified = True
    for field, value in extra.items():
        setattr(user, field, value)
    user.save()
    return user


# --------------------------------------------------------------------------
# Base: one game, 3 questions, team A (player1 + player2), team B (player3)
# --------------------------------------------------------------------------
@override_settings(CHANNEL_LAYERS=TEST_CHANNEL_LAYERS)
class BaseSessionTestCase(TransactionTestCase):
    def setUp(self):
        self.admin = make_user("admin", is_staff=True, is_superuser=True)
        self.player1 = make_user("player1")
        self.player2 = make_user("player2")
        self.player3 = make_user("player3")
        self.outsider = make_user("outsider")

        self.pool = Pool.objects.create()
        self.q1 = self.make_question("Capital of France?", "Paris")
        self.q2 = self.make_question("Capital of Italy?", "Rome")
        self.q3 = self.make_question("Capital of Spain?", "Madrid")

        self.game = Game.objects.create(code=GAME_CODE, status=OPEN_STATUS)
        self.game.pools.add(self.pool)

        self.team_a = Team.objects.create(name="Team A", is_valid=True)
        self.team_b = Team.objects.create(name="Team B", is_valid=True)
        for team in (self.team_a, self.team_b):
            GameTeam.objects.create(
                game=self.game, team=team, is_ready=False, life=3, score=0
            )

        Member.objects.create(team=self.team_a, user=self.player1, is_accepted=True)
        Member.objects.create(team=self.team_a, user=self.player2, is_accepted=True)
        Member.objects.create(team=self.team_b, user=self.player3, is_accepted=True)

    def make_question(self, question, answer):
        return Question.objects.create(
            pool=self.pool, question=question, answer=answer, type="text"
        )

    # ---- async DB helpers -------------------------------------------------
    async def start_game_in_db(self, question=None):
        """Put the game in 'running' state without going through the websocket."""
        timer = await QuestionTimer.objects.acreate(
            question=question or self.q1,
            started_at=timezone.now(),
            status=QuestionTimer.Status.RUNNING,
        )
        await Game.objects.filter(pk=self.game.pk).aupdate(
            question_timer=timer, status=START_STATUS
        )
        return timer

    async def get_timer(self):
        game = await Game.objects.select_related("question_timer").aget(pk=self.game.pk)
        return game.question_timer

    async def set_timer(self, **fields):
        timer = await self.get_timer()
        await QuestionTimer.objects.filter(pk=timer.pk).aupdate(**fields)

    async def expire_timer(self):
        timer = await self.get_timer()
        await self.set_timer(
            started_at=timezone.now() - timedelta(seconds=timer.duration_seconds + 60)
        )

    async def get_ready(self, team):
        game_team = await self.get_game_team(team)
        game_team.is_ready = True
        await game_team.asave(update_fields=["is_ready"])

    async def get_game_team(self, team=None):
        return await GameTeam.objects.aget(game=self.game, team=team or self.team_a)

    # ---- assertions -------------------------------------------------------
    def question_payload(self, question):
        return {
            "type": "question",
            "message": {"type": question.type, "question": question.question},
        }

    def assert_error(self, message, text=None):
        self.assertEqual(message["type"], "error", message)
        if text is not None:
            self.assertEqual(message["message"], text)


# --------------------------------------------------------------------------
# Connection
# --------------------------------------------------------------------------
class ConnectionTests(BaseSessionTestCase):
    async def test_member_can_connect(self):
        communicator = build_communicator(GAME_CODE, self.player1)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)
        self.assertEqual(
            await recv(communicator),
            {"type": "connected", "message": "connection enabled"},
        )
        await communicator.disconnect()

    async def test_admin_can_connect_without_being_in_a_team(self):
        async with open_socket(self.admin):
            pass

    async def test_non_member_is_rejected_and_closed(self):
        communicator = build_communicator(GAME_CODE, self.outsider)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)  # accept() runs before the membership check

        self.assert_error(
            await recv(communicator), "You didn't subscribed for that room."
        )
        close = await communicator.receive_output()
        self.assertEqual(close["type"], "websocket.close")
        await communicator.disconnect()

    async def test_unknown_game_is_rejected_and_closed(self):
        communicator = build_communicator("NOPE", self.player1)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)

        self.assert_error(await recv(communicator), "Game does not exist.")
        close = await communicator.receive_output()
        self.assertEqual(close["type"], "websocket.close")
        await communicator.disconnect()

    async def test_unauthenticated_user_is_closed_with_4003(self):
        communicator = build_communicator(GAME_CODE)  # AnonymousUser
        connected, code = await communicator.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4003)

    async def test_unverified_email_user_is_closed_with_4003(self):
        self.player1.email_verified = False
        communicator = build_communicator(GAME_CODE, self.player1)
        connected, code = await communicator.connect()
        self.assertFalse(connected)
        self.assertEqual(code, 4003)

    async def test_room_open_or_started_accepts_members(self):
        await self.get_ready(self.team_a)
        for status in (OPEN_STATUS, START_STATUS):
            with self.subTest(status=status):
                await Game.objects.filter(pk=self.game.pk).aupdate(status=status)
                async with open_socket(self.player1):
                    pass

    async def test_closed_room_is_refused(self):
        await Game.objects.filter(pk=self.game.pk).aupdate(status=CLOSED_STATUS)
        communicator = build_communicator(GAME_CODE, self.player1)

        connected, _ = await communicator.connect()
        self.assertTrue(connected)
        self.assert_error(
            await recv(communicator),
            "You don't have the autorization to enter this room.",
        )
        close = await communicator.receive_output()
        self.assertEqual(close["type"], "websocket.close")
        await communicator.disconnect()

    async def test_team_list_is_sent_on_connect(self):
        async with open_socket(self.player1) as p1:
            self.assertCountEqual(
                p1.team_list,
                [
                    {"teams_name": "Team A", "ready": False},
                    {"teams_name": "Team B", "ready": False},
                ],
            )

    async def test_team_list_is_broadcast_to_the_room_when_someone_joins(self):
        first = build_communicator(GAME_CODE, self.admin)
        await first.connect()
        self.assertEqual(
            await recv(first),
            {"type": "connected", "message": "connection enabled"},
        )
        self.assertEqual((await recv(first))["type"], "team_list")  # its own join

        second = build_communicator(GAME_CODE, self.player1)
        await second.connect()
        self.assertEqual(
            await recv(second), {"type": "connected", "message": "connection enabled"}
        )
        self.assertEqual((await recv(second))["type"], "team_list")  # its own join
        self.assertEqual((await recv(first))["type"], "team_list")  # broadcast to first

        await first.disconnect()
        await second.disconnect()


# --------------------------------------------------------------------------
# Generic message validation
# --------------------------------------------------------------------------
class MessageValidationTests(BaseSessionTestCase):
    async def test_invalid_json(self):
        async with open_socket(self.player1) as player:
            await player.send_to(text_data="{not json")
            self.assert_error(await recv(player), "Invalid JSON")

    async def test_message_type_must_be_action(self):
        async with open_socket(self.player1) as player:
            for raw in ('{"type": "hello"}', "[]", '{"action": "answer"}'):
                with self.subTest(raw=raw):
                    await player.send_to(text_data=raw)
                    self.assert_error(await recv(player), "Unknown message type")

    async def test_payload_must_be_an_object(self):
        async with open_socket(self.player1) as player:
            await player.send_to(
                text_data=json.dumps(
                    {"type": "action", "action": "answer", "payload": [1, 2]}
                )
            )
            self.assert_error(await recv(player), "invalid payload")

    async def test_action_must_be_a_string(self):
        async with open_socket(self.player1) as player:
            for action in (123, None, ["answer"]):
                with self.subTest(action=action):
                    await player.send_to(
                        text_data=json.dumps({"type": "action", "action": action})
                    )
                    self.assert_error(await recv(player), "action isn't a string")

    async def test_player_cannot_use_admin_actions(self):
        async with open_socket(self.player1) as player:
            for action in ("start", "next", "pause", "resolve", "timer"):
                with self.subTest(action=action):
                    await send_action(player, action)
                    self.assert_error(
                        await recv(player), f"{action} is not a valid user action"
                    )

        await self.game.arefresh_from_db()
        self.assertIsNone(self.game.question_timer_id)
        self.assertNotEqual(self.game.status, START_STATUS)

    async def test_admin_cannot_use_player_actions(self):
        async with open_socket(self.admin) as admin:
            for action in ("answer", "complain"):
                with self.subTest(action=action):
                    await send_action(admin, action)
                    self.assert_error(
                        await recv(admin), f"{action} is not a valid admin action"
                    )

    async def test_unknown_action(self):
        async with open_socket(self.player1) as player:
            await send_action(player, "dance")
            self.assert_error(await recv(player), "dance is not a valid user action")


# --------------------------------------------------------------------------
# Admin actions: start / next / pause / resolve / timer
# --------------------------------------------------------------------------
class AdminActionsTests(BaseSessionTestCase):
    # ---- start ------------------------------------------------------------
    async def test_start_game(self):
        await GameTeam.objects.filter(game=self.game).aupdate(life=1)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "start")

            expected = self.question_payload(self.q1)
            self.assertEqual(await recv(admin), expected)
            self.assertEqual(await recv(player), expected)

        await self.game.arefresh_from_db()
        self.assertEqual(self.game.status, START_STATUS)

        timer = await self.get_timer()
        self.assertEqual(timer.question_id, self.q1.id)
        self.assertEqual(timer.status, QuestionTimer.Status.RUNNING)
        self.assertIsNotNone(timer.started_at)
        self.assertEqual(timer.accumulated_pause, 0)

        for team in (self.team_a, self.team_b):
            self.assertEqual((await self.get_game_team(team)).life, 4)

    async def test_start_game_without_questions(self):
        empty_game = await Game.objects.acreate(code="EMPTY1", status=OPEN_STATUS)
        await empty_game.pools.aadd(await Pool.objects.acreate())

        async with open_socket(self.admin, code="EMPTY1") as admin:
            await send_action(admin, "start")
            self.assert_error(await recv(admin))

        await empty_game.arefresh_from_db()
        self.assertIsNone(empty_game.question_timer_id)

    # ---- pause / resume ---------------------------------------------------
    async def test_pause_then_resume(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "pause")
            for communicator in (admin, player):
                self.assertEqual((await recv(communicator))["type"], "timer")

            timer = await self.get_timer()
            self.assertEqual(timer.status, QuestionTimer.Status.PAUSED)
            self.assertIsNotNone(timer.paused_at)

            # pretend the pause lasted 10 seconds
            await self.set_timer(paused_at=timezone.now() - timedelta(seconds=10))

            await send_action(admin, "pause")  # resume
            for communicator in (admin, player):
                self.assertEqual((await recv(communicator))["type"], "timer")

        timer = await self.get_timer()
        self.assertEqual(timer.status, QuestionTimer.Status.RUNNING)
        self.assertIsNone(timer.paused_at)
        self.assertAlmostEqual(timer.accumulated_pause, 10, delta=1)

    async def test_pause_accumulates_over_several_pauses(self):
        await self.start_game_in_db()

        async with open_socket(self.admin) as admin:
            for _ in range(2):
                await send_action(admin, "pause")
                await recv(admin)
                await self.set_timer(paused_at=timezone.now() - timedelta(seconds=5))
                await send_action(admin, "pause")
                await recv(admin)

        timer = await self.get_timer()
        self.assertAlmostEqual(timer.accumulated_pause, 10, delta=1)

    async def test_pause_before_game_started(self):
        async with open_socket(self.admin) as admin:
            await send_action(admin, "pause")
            self.assert_error(await recv(admin), "The game haven't started yet.")

    # ---- next question ----------------------------------------------------
    async def test_next_question_before_start(self):
        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assert_error(await recv(admin), "The game haven't started yet.")

    async def test_next_question_refused_while_timer_running(self):
        await self.start_game_in_db()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assert_error(
                await recv(admin),
                "Can't pass to the next question, the question is not yet finished.",
            )

        self.assertEqual((await self.get_timer()).question_id, self.q1.id)

    async def test_next_question_refused_while_paused(self):
        """The clock is frozen during a pause, even if a lot of wall time passes."""
        await self.start_game_in_db()
        now = timezone.now()
        await self.set_timer(
            started_at=now - timedelta(seconds=100),
            paused_at=now - timedelta(seconds=95),  # only 5s elapsed at pause time
            status=QuestionTimer.Status.PAUSED,
        )

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assert_error(await recv(admin))

        self.assertEqual((await self.get_timer()).question_id, self.q1.id)

    async def test_accumulated_pause_extends_the_timer(self):
        await self.start_game_in_db()
        timer = await self.get_timer()
        # elapsed = duration + 10 - 15 = duration - 5  -> not finished yet
        await self.set_timer(
            started_at=timezone.now() - timedelta(seconds=timer.duration_seconds + 10),
            accumulated_pause=15,
        )

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assert_error(await recv(admin))

            # elapsed = duration + 10 - 5 = duration + 5 -> finished
            await self.set_timer(accumulated_pause=5)
            await send_action(admin, "next")
            self.assertEqual(await recv(admin), self.question_payload(self.q2))

    async def test_next_question_after_timer_ends(self):
        await self.start_game_in_db()
        await self.expire_timer()
        await self.get_ready(self.team_a)
        await self.set_timer(accumulated_pause=12)
        await GameTeam.objects.filter(game=self.game).aupdate(life=0)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "next")

            expected = self.question_payload(self.q2)
            self.assertEqual(await recv(admin), expected)
            self.assertEqual(await recv(player), expected)

        timer = await self.get_timer()
        self.assertEqual(timer.question_id, self.q2.id)
        self.assertEqual(timer.status, QuestionTimer.Status.RUNNING)
        self.assertEqual(timer.accumulated_pause, 0)
        self.assertIsNone(timer.paused_at)
        self.assertLess((timezone.now() - timer.started_at).total_seconds(), 5)

        for team in (self.team_a, self.team_b):
            self.assertEqual((await self.get_game_team(team)).life, 4)

    async def test_next_question_continues_in_the_next_pool(self):
        pool2 = await Pool.objects.acreate()
        q4 = await Question.objects.acreate(
            pool=pool2, question="Capital of Germany?", answer="Berlin", type="text"
        )
        await self.game.pools.aadd(pool2)

        await self.start_game_in_db(question=self.q3)  # dernière question du pool 1
        await self.expire_timer()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assertEqual(await recv(admin), self.question_payload(q4))

    async def test_next_question_on_last_question(self):
        await self.start_game_in_db(question=self.q3)
        await self.expire_timer()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assert_error(await recv(admin), "This is the last question.")

        self.assertEqual((await self.get_timer()).question_id, self.q3.id)

    # ---- end timer (reveal the answer) -------------------------------------
    async def test_end_timer_before_finished(self):
        await self.start_game_in_db()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            self.assert_error(await recv(admin))

    async def test_end_timer_reveals_answer_to_everybody(self):
        await self.start_game_in_db()
        await self.expire_timer()
        await self.get_ready(self.team_a)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "timer")

            expected = {"type": "answer", "message": "Paris"}
            self.assertEqual(await recv(admin), expected)
            self.assertEqual(await recv(player), expected)

    async def test_end_timer_before_game_started(self):
        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            self.assert_error(await recv(admin), "The game haven't started yet.")

    # ---- resolve complain --------------------------------------------------
    async def test_resolve_complain_accepted_gives_a_point(self):
        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "resolve", username="player1", choice="accepted")
            self.assertEqual(
                await recv(player),
                {"type": "response_complain", "message": {"complain": "accepted"}},
            )

        self.assertEqual((await self.get_game_team()).score, 1)
        self.assertEqual((await self.get_game_team(self.team_b)).score, 0)

    async def test_resolve_complain_refused_gives_no_point(self):
        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "resolve", username="player1", choice="refused")
            self.assertEqual(
                await recv(player),
                {"type": "response_complain", "message": {"complain": "refused"}},
            )

        self.assertEqual((await self.get_game_team()).score, 0)

    async def test_resolve_complain_only_notifies_the_concerned_player(self):
        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player1,
            open_socket(self.player3) as player3,
        ):
            await send_action(admin, "resolve", username="player1", choice="accepted")

            self.assertEqual((await recv(player1))["type"], "response_complain")
            self.assertTrue(await player3.receive_nothing(timeout=0.3))

    async def test_resolve_complain_unknown_user(self):
        async with open_socket(self.admin) as admin:
            for username in ("ghost", "outsider"):
                with self.subTest(username=username):
                    await send_action(
                        admin, "resolve", username=username, choice="accepted"
                    )
                    self.assert_error(await recv(admin))

    async def test_resolve_complain_invalid_payload(self):
        async with open_socket(self.admin) as admin:
            for payload in ({}, {"username": "player1"}, {"choice": "accepted"}):
                with self.subTest(payload=payload):
                    await send_action(admin, "resolve", **payload)
                    self.assert_error(await recv(admin), "invalid payload")

        self.assertEqual((await self.get_game_team()).score, 0)


# --------------------------------------------------------------------------
# Player actions: answer / complain / ready
# --------------------------------------------------------------------------
class PlayerActionsTests(BaseSessionTestCase):
    # ---- answer: correct ---------------------------------------------------
    async def test_correct_answer_gives_a_point_and_broadcasts_leaderboard(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)
        await self.get_ready(self.team_b)

        async with open_socket(self.player1) as p1, open_socket(self.player3) as p3:
            await send_action(p1, "answer", answer="Paris")

            by_type = {m["type"]: m for m in await collect(p1, 2)}
            self.assertEqual(set(by_type), {"correct", "leaderboard"})
            self.assertEqual(by_type["correct"]["message"], "Correct response !")
            self.assertEqual(
                by_type["leaderboard"]["message"],
                [
                    {"rank": 1, "name": "Team A", "score": 1},
                    {"rank": 2, "name": "Team B", "score": 0},
                ],
            )

            # the whole room gets the new leaderboard
            self.assertEqual(await recv(p3), by_type["leaderboard"])

        team = await self.get_game_team()
        self.assertEqual(team.score, 1)
        self.assertEqual(team.life, 3)

    async def test_answer_tolerates_case_spaces_and_small_typos(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)
        answers = ("Paris", "paris", "  Paris  ", "Pariss")

        async with open_socket(self.player1) as p1:
            for answer in answers:
                with self.subTest(answer=answer):
                    await send_action(p1, "answer", answer=answer)
                    types = {m["type"] for m in await collect(p1, 2)}
                    self.assertEqual(types, {"correct", "leaderboard"})

        self.assertEqual((await self.get_game_team()).score, len(answers))

    # ---- answer: wrong -----------------------------------------------------
    async def test_wrong_answer_removes_a_life(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with open_socket(self.player1) as p1:
            await send_action(p1, "answer", answer="Lyon")
            self.assertEqual(
                await recv(p1),
                {"type": "incorrect", "message": "Incorrect response..."},
            )

        team = await self.get_game_team()
        self.assertEqual(team.life, 2)
        self.assertEqual(team.score, 0)

    async def test_lives_are_shared_by_the_whole_team(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with open_socket(self.player1) as p1, open_socket(self.player2) as p2:
            await send_action(p1, "answer", answer="Lyon")
            await recv(p1)
            await send_action(p2, "answer", answer="Marseille")
            await recv(p2)

        self.assertEqual((await self.get_game_team(self.team_a)).life, 1)
        self.assertEqual((await self.get_game_team(self.team_b)).life, 3)

    async def test_no_more_life_blocks_further_answers(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with open_socket(self.player1) as p1:
            for _ in range(2):
                await send_action(p1, "answer", answer="Lyon")
                self.assertEqual((await recv(p1))["type"], "incorrect")

            # third wrong answer: incorrect + game over
            await send_action(p1, "answer", answer="Lyon")
            self.assertEqual(
                [m["type"] for m in await collect(p1, 2)], ["incorrect", "no_life"]
            )
            self.assertEqual((await self.get_game_team()).life, 0)

            # any further answer (even the right one) is refused
            for answer in ("Lyon", "Paris"):
                with self.subTest(answer=answer):
                    await send_action(p1, "answer", answer=answer)
                    self.assertEqual(
                        await recv(p1),
                        {"type": "no_life", "message": "Game Over, no more life"},
                    )

        team = await self.get_game_team()
        self.assertEqual(team.life, 0)
        self.assertEqual(team.score, 0)

    # ---- answer: refused ---------------------------------------------------
    async def test_answer_invalid_payload(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with open_socket(self.player1) as p1:
            for answer in (None, 123, "", "   "):
                with self.subTest(answer=answer):
                    await send_action(p1, "answer", answer=answer)
                    self.assert_error(await recv(p1), "invalid payload")

            # no payload key at all
            await p1.send_to(
                text_data=json.dumps({"type": "action", "action": "answer"})
            )
            self.assert_error(await recv(p1), "invalid payload")

        team = await self.get_game_team()
        self.assertEqual((team.score, team.life), (0, 3))

    async def test_answer_before_game_started(self):
        async with open_socket(self.player1) as p1:
            await send_action(p1, "answer", answer="Paris")
            self.assert_error(await recv(p1), "The game haven't started yet.")

        self.assertEqual((await self.get_game_team()).score, 0)

    async def test_answer_after_timer_expired(self):
        await self.start_game_in_db()
        await self.expire_timer()
        await self.get_ready(self.team_a)

        async with open_socket(self.player1) as p1:
            await send_action(p1, "answer", answer="Paris")
            self.assert_error(await recv(p1))

        team = await self.get_game_team()
        self.assertEqual((team.score, team.life), (0, 3))

    # ---- leaderboard -------------------------------------------------------
    async def test_leaderboard_ranks_ties_and_ignores_invalid_teams(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        team_c = await Team.objects.acreate(name="Team C", is_valid=True)
        team_d = await Team.objects.acreate(name="Team D", is_valid=False)
        await GameTeam.objects.acreate(
            game=self.game, team=team_c, is_ready=True, life=3, score=3
        )
        await GameTeam.objects.acreate(
            game=self.game, team=team_d, is_ready=True, life=3, score=99
        )
        await GameTeam.objects.filter(game=self.game, team=self.team_a).aupdate(score=4)
        await GameTeam.objects.filter(game=self.game, team=self.team_b).aupdate(score=5)

        async with open_socket(self.player1) as p1:
            await send_action(p1, "answer", answer="Paris")  # team A: 4 -> 5
            messages = await collect(p1, 2)

        leaderboard = next(m for m in messages if m["type"] == "leaderboard")
        self.assertEqual(
            leaderboard["message"],
            [
                {"rank": 1, "name": "Team A", "score": 5},
                {"rank": 1, "name": "Team B", "score": 5},
                {"rank": 3, "name": "Team C", "score": 3},
            ],
        )

    # ---- complain ----------------------------------------------------------
    async def test_complain_is_forwarded_to_admin(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            for complain in ("question_false", "answer_right"):
                with self.subTest(complain=complain):
                    await send_action(p1, "complain", complain=complain)

                    message = await recv(admin)
                    self.assertEqual(message["type"], "complain")
                    self.assertEqual(message["message"]["complain"], complain)
                    self.assertEqual(message["message"]["username"], "player1")
                    self.assertIn("game_team", message["message"])

    async def test_complain_is_not_sent_to_other_players(self):
        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as p1,
            open_socket(self.player3) as p3,
        ):
            await send_action(p1, "complain", complain="question_false")
            self.assertEqual((await recv(admin))["type"], "complain")
            self.assertTrue(await p3.receive_nothing(timeout=0.3))

    async def test_complain_invalid_value(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            for complain in ("nope", None, 42):
                with self.subTest(complain=complain):
                    await send_action(p1, "complain", complain=complain)
                    self.assert_error(await recv(p1), "No valide complain.")

            self.assertTrue(await admin.receive_nothing(timeout=0.3))

    # ---- ready ----------------------------------------------------------
    async def test_ready_increment(self):
        async with (
            open_socket(self.player1) as p1,
            open_socket(self.player3) as p3,
            open_socket(self.admin) as admin,
        ):
            await send_action(p1, "get_ready")
            self.assertEqual((await recv_skip_team_list(admin))["message"], 1)
            await send_action(p3, "get_ready")
            self.assertEqual((await recv_skip_team_list(admin))["message"], 2)

    async def test_team_list_is_updated_when_a_team_gets_ready(self):
        async with open_socket(self.player1) as p1, open_socket(self.admin) as admin:
            await send_action(p1, "get_ready")

            message = await recv_type(admin, "team_list")
            self.assertCountEqual(
                message["message"],
                [
                    {"teams_name": "Team A", "ready": True},
                    {"teams_name": "Team B", "ready": False},
                ],
            )
