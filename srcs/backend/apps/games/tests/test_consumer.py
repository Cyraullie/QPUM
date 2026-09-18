import json

from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from django.test import TransactionTestCase
from django.urls import re_path

from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator

from apps.games.consumers import SessionConsumer
from apps.games.models import Game
from apps.users.models import Team
from apps.questions.models import Pool


User = get_user_model()

application = URLRouter(
    [
        re_path(r"ws/session/(?P<code>\w+)/$", SessionConsumer.as_asgi()),
    ]
)


def build_communicator(code, user=None):
    communicator = WebsocketCommunicator(application, f"/ws/session/{code}/")
    communicator.scope["user"] = user or AnonymousUser()
    communicator.scope["url_route"] = {"kwargs": {"code": code}}
    return communicator


class SessionConsumerTests(TransactionTestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="player1", email="email_player_1", password="pw"
        )
        self.other_user = User.objects.create_user(
            username="player2", email="email_player_2", password="pw"
        )
        self.user.email_verified = True
        self.other_user.email_verified = True

        self.pool = Pool.objects.create(name="pool_name")
        self.team = Team.objects.create(name="Team A")
        self.game = Game.objects.create(code="ABC123", pool=self.pool)
        self.game.teams.add(self.team)
        self.team.members.add(self.user)

    async def test_connect_succeeds_when_user_in_team(self):
        communicator = build_communicator(code=self.game.code, user=self.user)

        connected, _ = await communicator.connect()
        self.assertTrue(connected)

        message = await communicator.receive_from()
        self.assertEqual(message, "connection enabled")

        await communicator.disconnect()

    async def test_connect_rejects_when_user_not_in_team(self):
        communicator = build_communicator(code=self.game.code, user=self.other_user)

        connected, _ = await communicator.connect()
        self.assertTrue(connected)

        message = await communicator.receive_from()
        self.assertEqual(message, "You didn't subscribed for that room.")

        await communicator.disconnect()

    async def test_connect_rejects_when_game_does_not_exist(self):
        communicator = build_communicator(code="NOPE", user=self.user)

        connected, _ = await communicator.connect()
        self.assertTrue(connected)

        message = await communicator.receive_from()
        self.assertEqual(message, "Game does not exist.")

        await communicator.disconnect()

    async def test_receive_echoes_message(self):
        communicator = build_communicator(code=self.game.code, user=self.user)
        connected, _ = await communicator.connect()
        self.assertTrue(connected)

        await communicator.receive_from()

        await communicator.send_to(text_data=json.dumps({"message": "hello"}))
        response = await communicator.receive_from()
        self.assertEqual(json.loads(response), {"message": "hello"})

        await communicator.disconnect()

    async def test_unauthenticated_user_is_closed_with_4003(self):
        communicator = build_communicator(code=self.game.code)  # AnonymousUser
        connected, _ = await communicator.connect()
        self.assertFalse(connected)

    async def test_unverified_email_user_is_closed_with_4003(self):
        self.user.email_verified = False
        await self.user.asave()
        communicator = build_communicator(code=self.game.code, user=self.user)
        connected, _ = await communicator.connect()
        self.assertFalse(connected)
