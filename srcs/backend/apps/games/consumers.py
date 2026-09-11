from channels.generic.websocket import AsyncWebsocketConsumer
from .models import Game
from channels.db import database_sync_to_async
from asgiref.sync import sync_to_async
import json


class SessionConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.code = self.scope["url_route"]["kwargs"]["code"]
        self.group_name = f"room_{self.code}"
        self.user = self.scope.get("user")

        if not self.user.is_authenticated:
            await self.close(code=4003)
            return

        # the verified email feature is not currently here
        # if not self.user.email_verified:
        #     await self.close(code=4003)
        #     return

        await self.accept()

        check = await self.check_room()

        if check is None:
            await self.send(text_data="Game does not exist.")
            await self.close()
        elif not check:
            await self.send(text_data="You didn't subscribed for that room.")
            await self.close()

        await self.send(text_data="connection enabled")

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message = text_data_json["message"]

        await self.send(text_data=json.dumps({"message": message}))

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
