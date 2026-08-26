from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
 
from apps.games.models import Game
from apps.games.serializers import GameSerializer
from apps.users.views.autorization_views import IsSuperUser, IsUserLambda

# Create your views here.

class GameListCreateView(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [
                IsSuperUser(),
            ]

        if self.request.method == "GET":
            return [
                IsSuperUser(),
            ]

        return super().get_permissions()

    def get(self, request):
        return list_all_games(request)

    def post(self, request):
        return create_game(request)


def create_game(request):
	serializer = GameSerializer(data=request.data)
	if not serializer.is_valid():

		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	game = serializer.save()
	
	
	return Response(GameSerializer(game).data)

def list_all_games(request):
	games = Game.objects.all()
	return Response(GameSerializer(games, many=True).data, status=200)