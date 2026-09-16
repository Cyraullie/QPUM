from channels.generic.websocket import AsyncWebsocketConsumer
from .models import Game
from channels.db import database_sync_to_async
from asgiref.sync import sync_to_async
import json

ADMIN_ACTION_HANDLER = {}

PLAYER_ACTION_HANDLER = {
    "answer": "handle_answer",
    "complain": "handle_complain",
}


class SessionConsumer(AsyncWebsocketConsumer):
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
            await self.error(text_data="Game does not exist.")
            await self.close()
        elif not check:
            await self.error(text_data="You didn't subscribed for that room.")
            await self.close()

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

    async def handle_answer(self, payload):
        answer = payload.get("answer")
        if not answer and type(answer) != str:
            await self.error("invalid payload")
            return
