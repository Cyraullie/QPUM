import asyncio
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
END_STATUS = "E"
CLOSED_STATUS = "C"

RESET_LIFE = 4  # what reset_team_life() puts in the database
RECV_TIMEOUT = 2

ROOM_STATE_TYPE = "leaderboard"
CONNECTED_MESSAGE = {"type": "connected", "message": "connection enabled"}
NOT_ALLOWED = "You don't have the autorization to enter this room."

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


async def recv(communicator, timeout=RECV_TIMEOUT):
    """Next message, JSON-decoded. A timeout becomes a readable test failure."""
    try:
        raw = await communicator.receive_from(timeout=timeout)
    except (asyncio.TimeoutError, TimeoutError):
        raise AssertionError(f"no message received within {timeout}s") from None
    return json.loads(raw)


async def collect(communicator, count):
    """Read `count` messages (order isn't guaranteed between direct sends and
    group broadcasts, so compare by type)."""
    messages = []
    for _ in range(count):
        try:
            messages.append(await recv(communicator))
        except AssertionError:
            got = [m["type"] for m in messages]
            raise AssertionError(
                f"expected {count} messages, only got {len(messages)}: {got}"
            ) from None
    return messages


async def recv_type(communicator, *types):
    """Next message whose type is one of `types`; the others are skipped."""
    skipped = []
    while True:
        try:
            message = await recv(communicator)
        except AssertionError:
            raise AssertionError(
                f"no message of type {types} received (skipped: {skipped})"
            ) from None
        if message["type"] in types:
            return message
        skipped.append(message["type"])


async def recv_skip(communicator, *skipped_types):
    """Next message whose type is NOT one of `skipped_types`."""
    while True:
        message = await recv(communicator)
        if message["type"] not in skipped_types:
            return message


async def drain(communicator, timeout=0.3):
    """Everything still waiting on the socket (use it to assert 'not received')."""
    messages = []
    while not await communicator.receive_nothing(timeout=timeout):
        messages.append(await recv(communicator))
    return messages


async def send_action(communicator, action, **payload):
    await communicator.send_to(
        text_data=json.dumps({"type": "action", "action": action, "payload": payload})
    )


_room_sockets = {}  # code -> communicators currently connected to that room


async def rejoin_types(code):
    """Messages sent on connect when the game is already running."""
    game = await Game.objects.aget(code=code)
    if game.status == START_STATUS and game.question_timer_id:
        return ["question", "timer"]
    return []


async def read_connection_messages(communicator, user, code, is_new=False):
    """Consume all messages triggered by a connection for this socket."""
    expected = ["status", "leaderboard"]

    if user.is_superuser:
        expected.append("ready")

    rejoin = await rejoin_types(code) if is_new else []
    expected.extend(rejoin)

    messages = await collect(communicator, len(expected))
    by_type = {}
    for message in messages:
        by_type.setdefault(message["type"], []).append(message)

    received = {message["type"] for message in messages}
    assert received == set(expected), (
        f"unexpected connection messages: {messages}; expected {expected}"
    )

    if "leaderboard" in by_type:
        communicator.room_state = by_type["leaderboard"][0]["message"]

    communicator.connection_messages = messages
    communicator.rejoin = {
        message_type: by_type[message_type][0]
        for message_type in rejoin
    }
    return messages


@asynccontextmanager
async def open_socket(user, code=GAME_CODE):
    """Connect, consume all connection broadcasts, and always disconnect."""
    communicator = build_communicator(code, user)
    connected, _ = await communicator.connect()
    assert connected, "the connection was refused"
    try:
        greeting = await recv(communicator)
        assert greeting == CONNECTED_MESSAGE, f"unexpected greeting: {greeting}"

        await read_connection_messages(communicator, user, code, is_new=True)

        room = _room_sockets.setdefault(code, [])
        for other in room:
            await read_connection_messages(other, other.scope["user"], code)

        room.append(communicator)
        try:
            yield communicator
        finally:
            room.remove(communicator)
    finally:
        try:
            await communicator.disconnect()
        except asyncio.CancelledError:
            pass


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
        _room_sockets.clear()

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

        self.team_a = Team.objects.create(
            name="Team A", is_valid=True, is_qualified=False
        )
        self.team_b = Team.objects.create(
            name="Team B", is_valid=True, is_qualified=False
        )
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
        """Put the game in 'running' state without going through the websocket.

        Note: once the game is started, players can only join if their team is
        ready (see is_room_open), so call get_ready(team) before open_socket.
        """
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

    def build_consumer(self):
        consumer = SessionConsumer()
        consumer.code = GAME_CODE
        return consumer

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

    async def add_team(self, name, score=0, is_qualified=False):
        team = await Team.objects.acreate(
            name=name, is_valid=True, is_qualified=is_qualified
        )
        await GameTeam.objects.acreate(
            game=self.game, team=team, is_ready=True, life=3, score=score
        )
        return team

    async def is_qualified(self, team):
        return (await Team.objects.aget(pk=team.pk)).is_qualified

    # ---- assertions -------------------------------------------------------
    async def question_payload(self, question):
        """Expected websocket payload for a question, including pool progress."""
        question_ids = [
            question_id
            async for question_id in Question.objects.filter(
                pool_id=question.pool_id
            ).order_by("id").values_list("id", flat=True)
        ]
        question_index = question_ids.index(question.id)
        return {
            "type": "question",
            "message": {
                "type": question.type,
                "question": question.question,
                "counter_question": question_index + 1,
                "total_questions": len(question_ids),
                "actual_question": question_index,
            },
        }

    def assert_error(self, message, text=None):
        self.assertEqual(message["type"], "error", message)
        if text is not None:
            self.assertEqual(message["message"], text)

    async def assert_refused(self, user, text):
        """The consumer accepts the socket, sends an error, then closes it."""
        communicator = build_communicator(GAME_CODE, user)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)
        self.assert_error(await recv(communicator), text)
        close = await communicator.receive_output()
        self.assertEqual(close["type"], "websocket.close")
        await communicator.disconnect()


# --------------------------------------------------------------------------
# Connection
# --------------------------------------------------------------------------
class ConnectionTests(BaseSessionTestCase):
    async def test_member_can_connect(self):
        communicator = build_communicator(GAME_CODE, self.player1)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)
        self.assertEqual(await recv(communicator), CONNECTED_MESSAGE)
        await communicator.disconnect()

    async def test_admin_can_connect_without_being_in_a_team(self):
        async with open_socket(self.admin):
            pass

    async def test_non_member_is_rejected_and_closed(self):
        await self.assert_refused(self.outsider, "You didn't subscribed for that room.")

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

    # ---- is_room_open ------------------------------------------------------
    async def test_open_room_accepts_members(self):
        async with open_socket(self.player1):
            pass

    async def test_started_room_accepts_ready_teams(self):
        await self.get_ready(self.team_a)
        await Game.objects.filter(pk=self.game.pk).aupdate(status=START_STATUS)

        async with open_socket(self.player1):
            pass

    async def test_started_room_refuses_teams_that_are_not_ready(self):
        await Game.objects.filter(pk=self.game.pk).aupdate(status=START_STATUS)

        await self.assert_refused(self.player1, NOT_ALLOWED)

    async def test_started_room_still_accepts_the_admin(self):
        await Game.objects.filter(pk=self.game.pk).aupdate(status=START_STATUS)

        async with open_socket(self.admin):
            pass

    async def test_closed_room_is_refused(self):
        await self.get_ready(self.team_a)  # being ready doesn't help
        await Game.objects.filter(pk=self.game.pk).aupdate(status=CLOSED_STATUS)

        await self.assert_refused(self.player1, NOT_ALLOWED)

    # ---- room state broadcast ---------------------------------------------
    async def test_leaderboard_is_sent_on_connect(self):
        async with open_socket(self.player1) as p1:
            self.assertEqual(
                p1.room_state["leaderboard"],
                [
                    {
                        "rank": 1,
                        "name": "Team A",
                        "score": 0,
                        "is_ready": False,
                        "streak": 0,
                    },
                    {
                        "rank": 1,
                        "name": "Team B",
                        "score": 0,
                        "is_ready": False,
                        "streak": 0,
                    },
                ],
            )
            self.assertEqual(
                p1.room_state["team_rank"],
                {
                    "name": "Team A",
                    "score": 0,
                    "rank": 1,
                    "is_ready": False,
                    "is_qualified": False,
                    "streak": 0,
                },
            )

    async def test_status_is_sent_on_connect(self):
        async with open_socket(self.player1) as player:
            status = next(
                message for message in player.connection_messages
                if message["type"] == "status"
            )
            self.assertEqual(status["message"], OPEN_STATUS)

    async def test_admin_has_no_team_rank(self):
        async with open_socket(self.admin) as admin:
            self.assertIsNone(admin.room_state["team_rank"])

    async def test_leaderboard_is_broadcast_to_the_room_when_someone_joins(self):
        async with open_socket(self.admin) as admin:
            self.assertIn("leaderboard", admin.room_state)

            async with open_socket(self.player1) as player:
                self.assertIn("leaderboard", player.room_state)
                self.assertIn("leaderboard", admin.room_state)
                self.assertTrue(
                    any(m["type"] == "status" for m in player.connection_messages)
                )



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
            for action in ("answer", "complain", "get_ready"):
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
class PoolProgressTests(BaseSessionTestCase):
    async def test_current_pool_number_is_none_before_game_starts(self):
        consumer = self.build_consumer()

        self.assertIsNone(await consumer.current_pool_number())

    async def test_current_pool_number_is_one_in_first_pool(self):
        await self.start_game_in_db(question=self.q1)
        consumer = self.build_consumer()

        self.assertEqual(await consumer.current_pool_number(), 1)

    async def test_current_pool_number_is_two_in_second_pool(self):
        pool2 = await Pool.objects.acreate()
        question = await Question.objects.acreate(
            pool=pool2,
            question="Capital of Germany?",
            answer="Berlin",
            type="text",
        )
        await self.game.pools.aadd(pool2)
        await self.start_game_in_db(question=question)
        consumer = self.build_consumer()

        self.assertEqual(await consumer.current_pool_number(), 2)

    async def test_total_questions_counts_only_the_current_pool(self):
        pool2 = await Pool.objects.acreate()
        q4 = await Question.objects.acreate(
            pool=pool2,
            question="Capital of Germany?",
            answer="Berlin",
            type="text",
        )
        await Question.objects.acreate(
            pool=pool2,
            question="Capital of Portugal?",
            answer="Lisbon",
            type="text",
        )
        await self.game.pools.aadd(pool2)
        await self.start_game_in_db(question=q4)
        consumer = self.build_consumer()

        self.assertEqual(await consumer.total_questions(), 2)

    async def test_total_questions_is_zero_before_game_starts(self):
        consumer = self.build_consumer()

        self.assertEqual(await consumer.total_questions(), 0)


class AdminActionsTests(BaseSessionTestCase):
    # ---- start ------------------------------------------------------------
    async def test_start_game(self):
        await GameTeam.objects.filter(game=self.game).aupdate(life=1)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "start")

            expected = await self.question_payload(self.q1)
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
            self.assertEqual((await self.get_game_team(team)).life, RESET_LIFE)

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
            self.assertEqual(await recv(admin), await self.question_payload(self.q2))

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

            expected = await self.question_payload(self.q2)
            self.assertEqual(await recv(admin), expected)
            self.assertEqual(await recv(player), expected)

        timer = await self.get_timer()
        self.assertEqual(timer.question_id, self.q2.id)
        self.assertEqual(timer.status, QuestionTimer.Status.RUNNING)
        self.assertEqual(timer.accumulated_pause, 0)
        self.assertIsNone(timer.paused_at)
        self.assertLess((timezone.now() - timer.started_at).total_seconds(), 5)

        for team in (self.team_a, self.team_b):
            self.assertEqual((await self.get_game_team(team)).life, RESET_LIFE)

    async def test_next_question_continues_in_the_next_pool(self):
        pool2 = await Pool.objects.acreate()
        q4 = await Question.objects.acreate(
            pool=pool2, question="Capital of Germany?", answer="Berlin", type="text"
        )
        await self.game.pools.aadd(pool2)

        await self.start_game_in_db(question=self.q3)  # last question of pool 1
        await self.expire_timer()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "next")
            self.assertEqual(await recv(admin), await self.question_payload(q4))

        consumer = self.build_consumer()
        self.assertEqual(await consumer.current_pool_number(), 2)
        self.assertEqual(await consumer.total_questions(), 1)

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

            for communicator in (admin, player):
                messages = await collect(communicator, 3)
                by_type = {message["type"]: message for message in messages}
                self.assertEqual(set(by_type), {"leaderboard", "answer", "status"})
                self.assertEqual(by_type["answer"], {"type": "answer", "message": "Paris"})
                self.assertEqual(by_type["status"]["message"], START_STATUS)

    async def test_end_timer_before_game_started(self):
        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            self.assert_error(await recv(admin), "The game haven't started yet.")

    # ---- end timer on the last question: qualification --------------------
    async def test_end_timer_on_last_question_qualifies_the_top_two_teams(self):
        await GameTeam.objects.filter(game=self.game, team=self.team_a).aupdate(score=5)
        await GameTeam.objects.filter(game=self.game, team=self.team_b).aupdate(score=3)
        team_c = await self.add_team("Team C", score=1)
        team_d = await self.add_team(
            "Team D", score=99, is_qualified=True
        )  # already in
        await self.get_ready(
            self.team_b
        )  # player3 must be ready to join a started game

        await self.start_game_in_db(question=self.q3)
        await self.expire_timer()

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player3) as player,
        ):
            await send_action(admin, "timer")

            for communicator in (admin, player):
                messages = await collect(communicator, 5)
                by_type = {}
                for message in messages:
                    by_type.setdefault(message["type"], []).append(message)
                self.assertEqual(
                    set(by_type), {"leaderboard", "answer", "qualify", "status"}
                )
                self.assertEqual(len(by_type["leaderboard"]), 2)
                self.assertEqual(by_type["answer"][0]["message"], "Madrid")
                self.assertEqual(by_type["status"][0]["message"], END_STATUS)
                # Team D is already qualified, so it is excluded from the top two
                self.assertEqual(
                    [t["name"] for t in by_type["qualify"][0]["message"]],
                    ["Team A", "Team B"],
                )

        self.assertTrue(await self.is_qualified(self.team_a))
        self.assertTrue(await self.is_qualified(self.team_b))
        self.assertFalse(await self.is_qualified(team_c))
        self.assertTrue(await self.is_qualified(team_d))  # untouched

        await self.game.arefresh_from_db()
        self.assertEqual(self.game.status, END_STATUS)

    async def test_end_timer_on_a_normal_question_qualifies_nobody(self):
        await self.start_game_in_db()  # q1, not the last one
        await self.expire_timer()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            messages = await collect(admin, 3)
            by_type = {message["type"]: message for message in messages}
            self.assertEqual(set(by_type), {"leaderboard", "answer", "status"})
            self.assertEqual(by_type["answer"]["message"], "Paris")
            self.assertEqual(by_type["status"]["message"], START_STATUS)

        self.assertFalse(await self.is_qualified(self.team_a))
        self.assertFalse(await self.is_qualified(self.team_b))
        await self.game.arefresh_from_db()
        self.assertEqual(self.game.status, START_STATUS)

    async def test_end_timer_on_last_question_with_a_single_candidate(self):
        await Team.objects.filter(pk=self.team_b.pk).aupdate(is_qualified=True)
        await self.start_game_in_db(question=self.q3)
        await self.expire_timer()

        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            messages = await collect(admin, 5)
            by_type = {}
            for message in messages:
                by_type.setdefault(message["type"], []).append(message)
            self.assertEqual(
                set(by_type), {"leaderboard", "answer", "qualify", "status"}
            )
            self.assertEqual(len(by_type["leaderboard"]), 2)
            self.assertEqual(
                [t["name"] for t in by_type["qualify"][0]["message"]], ["Team A"]
            )
            self.assertEqual(by_type["status"][0]["message"], END_STATUS)

        self.assertTrue(await self.is_qualified(self.team_a))

    async def test_end_timer_on_last_question_before_expiry_qualifies_nobody(self):
        await self.start_game_in_db(question=self.q3)  # timer still running

        async with open_socket(self.admin) as admin:
            await send_action(admin, "timer")
            self.assert_error(await recv(admin))

        self.assertFalse(await self.is_qualified(self.team_a))
        self.assertFalse(await self.is_qualified(self.team_b))

    # ---- resolve complain --------------------------------------------------
    async def test_resolve_complain_accepted_gives_points(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player,
        ):
            await send_action(admin, "resolve", username="player1", choice="accepted")

            message = await recv_type(player, "response_complain")
            self.assertEqual(
                message,
                {"type": "response_complain", "message": {"complain": "accepted"}},
            )

        game_team = await self.get_game_team()
        self.assertEqual(game_team.points, 20)
        self.assertEqual(game_team.question_answered, 1)
        self.assertEqual(game_team.streak, 1)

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
        await self.start_game_in_db()
        await self.get_ready(self.team_a)
        await self.get_ready(self.team_b)

        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as player1,
            open_socket(self.player3) as player3,
        ):
            await send_action(admin, "resolve", username="player1", choice="accepted")

            message = await recv_type(player1, "response_complain")
            self.assertEqual(message["message"], {"complain": "accepted"})

            types = [m["type"] for m in await drain(player3)]
            self.assertNotIn("response_complain", types)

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
    async def test_correct_answer_awards_points_and_confirms_to_player(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)
        await self.get_ready(self.team_b)

        async with open_socket(self.player1) as p1, open_socket(self.player3) as p3:
            await send_action(p1, "answer", answer="Paris")
            self.assertEqual(
                await recv(p1),
                {"type": "correct", "message": "Correct response !"},
            )
            # handle_answer currently does not broadcast the leaderboard.
            self.assertTrue(await p1.receive_nothing(timeout=0.3))
            self.assertTrue(await p3.receive_nothing(timeout=0.3))

        game_team = await self.get_game_team()
        self.assertEqual(game_team.points, 20)
        self.assertEqual(game_team.question_answered, 1)
        self.assertEqual(game_team.streak, 1)
        self.assertEqual(game_team.life, 3)

    async def test_answer_tolerates_case_spaces_and_small_typos(self):
        await self.start_game_in_db()
        await self.get_ready(self.team_a)
        answers = ("Paris", "paris", "  Paris  ", "Pariss")

        async with open_socket(self.player1) as p1:
            for answer in answers:
                with self.subTest(answer=answer):
                    await send_action(p1, "answer", answer=answer)
                    self.assertEqual(
                        await recv(p1),
                        {"type": "correct", "message": "Correct response !"},
                    )

        game_team = await self.get_game_team()
        self.assertEqual(game_team.question_answered, len(answers))
        self.assertEqual(game_team.streak, len(answers))
        self.assertEqual(game_team.points, 86)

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
            await send_action(p1, "get_ready")
            message = (await recv_type(p1, "leaderboard"))["message"]
        self.assertEqual(
            message["leaderboard"],
            [
                {
                    "rank": 1,
                    "name": "Team B",
                    "score": 5,
                    "is_ready": False,
                    "streak": 0,
                },
                {
                    "rank": 2,
                    "name": "Team A",
                    "score": 4,
                    "is_ready": True,
                    "streak": 0,
                },
                {
                    "rank": 3,
                    "name": "Team C",
                    "score": 3,
                    "is_ready": True,
                    "streak": 0,
                },
            ],
        )
        self.assertEqual(
            message["team_rank"],
            {
                "name": "Team A",
                "score": 4,
                "rank": 2,
                "is_ready": True,
                "is_qualified": False,
                "streak": 0,
            },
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

        game_team = await self.get_game_team()
        self.assertFalse(game_team.complain_question)
        self.assertFalse(game_team.complain_answer)

    async def test_complain_is_not_sent_to_other_players(self):
        async with (
            open_socket(self.admin) as admin,
            open_socket(self.player1) as p1,
            open_socket(self.player3) as p3,
        ):
            await send_action(p1, "complain", complain="question_false")

            self.assertEqual((await recv(admin))["type"], "complain")
            self.assertTrue(await p3.receive_nothing(timeout=0.3))

    async def test_complain_question_can_only_be_sent_once(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            # Première réclamation : acceptée
            await send_action(p1, "complain", complain="question_false")

            message = await recv(admin)
            self.assertEqual(message["type"], "complain")
            self.assertEqual(message["message"]["complain"], "question_false")

            # Deuxième réclamation : message informatif au joueur
            await send_action(p1, "complain", complain="question_false")

            message = await recv(p1)
            self.assertEqual(
                message,
                {
                    "type": "message",
                    "message": "You have already complained about the question.",
                },
            )

            # Aucune deuxième réclamation n'est envoyée à l'admin
            self.assertTrue(await admin.receive_nothing(timeout=0.3))

        game_team = await self.get_game_team()
        self.assertFalse(game_team.complain_question)

    async def test_complain_answer_can_only_be_sent_once(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            # Première réclamation : acceptée
            await send_action(p1, "complain", complain="answer_right")

            message = await recv(admin)
            self.assertEqual(message["type"], "complain")
            self.assertEqual(message["message"]["complain"], "answer_right")

            # Deuxième réclamation : message informatif au joueur
            await send_action(p1, "complain", complain="answer_right")

            message = await recv(p1)
            self.assertEqual(
                message,
                {
                    "type": "message",
                    "message": "You have already complained about the answer.",
                },
            )

            # Aucune deuxième réclamation n'est envoyée à l'admin
            self.assertTrue(await admin.receive_nothing(timeout=0.3))

        game_team = await self.get_game_team()
        self.assertFalse(game_team.complain_answer)

    async def test_complain_types_are_independent(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            # Réclamation sur la question
            await send_action(p1, "complain", complain="question_false")
            self.assertEqual(
                (await recv(admin))["message"]["complain"],
                "question_false",
            )

            # Réclamation sur la réponse : toujours autorisée
            await send_action(p1, "complain", complain="answer_right")
            self.assertEqual(
                (await recv(admin))["message"]["complain"],
                "answer_right",
            )

        game_team = await self.get_game_team()
        self.assertFalse(game_team.complain_question)
        self.assertFalse(game_team.complain_answer)

    async def test_complain_invalid_value(self):
        async with open_socket(self.admin) as admin, open_socket(self.player1) as p1:
            for complain in ("nope", None, 42):
                with self.subTest(complain=complain):
                    await send_action(p1, "complain", complain=complain)
                    self.assert_error(await recv(p1), "Invalid complain.")

            self.assertTrue(await admin.receive_nothing(timeout=0.3))

        game_team = await self.get_game_team()
        self.assertTrue(game_team.complain_question)
        self.assertTrue(game_team.complain_answer)

    # ---- ready ----------------------------------------------------------
    async def test_ready_increment(self):
        async with (
            open_socket(self.player1) as p1,
            open_socket(self.player3) as p3,
            open_socket(self.admin) as admin,
        ):
            await send_action(p1, "get_ready")
            self.assertEqual((await recv_skip(admin, ROOM_STATE_TYPE))["message"], 1)
            await send_action(p3, "get_ready")
            self.assertEqual((await recv_skip(admin, ROOM_STATE_TYPE))["message"], 2)

    async def test_ready_is_idempotent(self):
        async with open_socket(self.player1) as p1, open_socket(self.admin) as admin:
            await send_action(p1, "get_ready")
            self.assertEqual((await recv_skip(admin, ROOM_STATE_TYPE))["message"], 1)
            await send_action(p1, "get_ready")
            self.assertEqual((await recv_skip(admin, ROOM_STATE_TYPE))["message"], 1)

        self.assertTrue((await self.get_game_team()).is_ready)

    async def test_leaderboard_is_updated_when_a_team_gets_ready(self):
        async with open_socket(self.player1) as p1, open_socket(self.admin) as admin:
            await send_action(p1, "get_ready")

            message = await recv_type(admin, ROOM_STATE_TYPE)
            by_name = {t["name"]: t for t in message["message"]["leaderboard"]}
            self.assertTrue(by_name["Team A"]["is_ready"])
            self.assertFalse(by_name["Team B"]["is_ready"])
            self.assertIsNone(message["message"]["team_rank"])  # admin: no team

            # the player sees its own team as ready too
            own = await recv_type(p1, ROOM_STATE_TYPE)
            self.assertTrue(own["message"]["team_rank"]["is_ready"])
