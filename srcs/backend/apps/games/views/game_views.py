from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status

from apps.games.models import Game, GameTeam, Points
from apps.users.models import Team, Member
from apps.games.serializers import GameSerializer
from apps.users.views.autorization_views import IsSuperUser, IsUserLambda
from apps.users.views.verification_views import IsEmailVerified

# Create your views here.


class GameListCreateView(APIView):
    """GET /games/  — liste
    POST /games/ — création"""

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsSuperUser(), IsEmailVerified()]
        if self.request.method == "GET":
            return [IsEmailVerified()]
        return super().get_permissions()

    def get(self, request):
        return list_all_games(request)

    def post(self, request):
        return create_game(request)


class GameDetailView(APIView):
    """PATCH /games/<id>/  — modification
    DELETE /games/<id>/ — suppression"""

    def get_permissions(self):
        return [IsSuperUser(), IsEmailVerified()]

    def patch(self, request, game_id):
        return update_game(request, game_id)

    def delete(self, request, game_id):
        return delete_game(request, game_id)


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
    data = []
    member = Member.objects.filter(user=request.user).first()
    for game in games:
        is_registered = False

        if member is not None:
            if member.team in game.teams.all():
                is_registered = True

        data.append(
            {
                "id": game.id,
                "code": game.code,
                "start": game.start_date.strftime("%H:%M"),
                "end": game.end_date.strftime("%H:%M"),
                "max_teams": game.max_teams,
                "nb_teams": len(game.teams.all()),
                "pools": [pool.id for pool in game.pools.all()],
                "status": game.status,
                "room": game.room,
                "registered": is_registered,
            }
        )
    return Response(data, status=200)


def update_game(request, game_id):
    if not (
        "start_date" in request.data
        or "end_date" in request.data
        or "room" in request.data
        or "status" in request.data
    	or "pools" in request.data
    ):
        return Response({"error": "Missing information"}, status=400)

    game = Game.objects.filter(id=game_id).first()
    if game is None:
        return Response({"error": "Not found"}, status=404)
    serializer = GameSerializer(game, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


def delete_game(request, game_id):
    game = Game.objects.filter(id=game_id).first()
    if game is None:
        return Response({"success": False, "error": "Team not found"}, status=404)
    game.delete()
    return Response({"success": True}, status=200)


@api_view(["POST"])
@permission_classes([IsUserLambda, IsEmailVerified])
def join_game(request, code):
    member = Member.objects.filter(user=request.user).first()
    if not member.is_leader:
        return Response(
            {"success": False, "error": "Not leader of this team"}, status=403
        )
    try:
        game = Game.objects.get(code=code)
    except Game.DoesNotExist:
        return Response({"success": False, "error": "Game not found"}, status=404)
    if game.status != "C":
        return Response(
            {"success": False, "error": "Subscibtion to this session not open"},
            status=403,
        )
    try:
        team = Team.objects.get(id=member.team_id)
    except Team.DoesNotExist:
        return Response({"success": False, "error": "Team not found"}, status=404)
    if game.teams.count() >= game.max_teams:
        return Response({"success": False, "error": "Game is full"}, status=403)
    if "test" not in game.room.lower() and team.accepted_members_count < 3:
        return Response(
            {"success": False, "error": "Not enough member in your team"},
            status=403,
        )

    game_teams = GameTeam.objects.filter(team=member.team)
    for game_team in game_teams:
        if game_team.game.start_date == game.start_date:
            return Response(
                {
                    "success": False,
                    "error": "You cannot register 2 sessions with the same schedule",
                },
                status=403,
            )

    points = Points.objects.create()

    GameTeam.objects.create(
        game=game,
        team=team,
        points=points,
    )

    return Response({"success": True, "message": "Team joined the game"})


@api_view(["DELETE"])
@permission_classes([IsUserLambda, IsEmailVerified])
def unregister_game(request, code):
    member = Member.objects.filter(user=request.user).first()
    if not member.is_leader:
        return Response(
            {"success": False, "error": "Not leader of this team"}, status=403
        )
    try:
        game = Game.objects.get(code=code)
    except Game.DoesNotExist:
        return Response({"success": False, "error": "Game not found"}, status=404)
    if game.status != "C":
        return Response(
            {"success": False, "error": "Subscibtion to this session not open"},
            status=403,
        )
    try:
        team = Team.objects.get(id=member.team_id)
    except Team.DoesNotExist:
        return Response({"success": False, "error": "Team not found"}, status=404)
    GameTeam.objects.filter(team=team, game=game).first().delete()
    return Response({"success": True, "message": "Team unregister to this game"})

@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response(
        {"status": "ok"},
        status=status.HTTP_200_OK
    )