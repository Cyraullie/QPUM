from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from django.db.models import Count
 
from apps.users.models import Member, Team
from apps.games.models import Game
from apps.users.serializers import TeamSerializer, MemberSerializer
from apps.users.views.autorization_views import IsSuperUser, IsUserLambda
from apps.users.views.verification_views import IsEmailVerified

#TODO block modification of the team if it's in a game
#TODO disqualified teams

class TeamListCreateView(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [
                IsAuthenticated(),
                IsUserLambda(),
            ]

        if self.request.method == "GET":
            return [
                IsAuthenticated(),
                IsSuperUser(),
            ]

        return super().get_permissions()

    def get(self, request):
        return list_all_teams(request)

    def post(self, request):
        return create_team(request)


@permission_classes([IsUserLambda, IsEmailVerified])
def create_team(request):
	if Member.objects.filter(user=request.user).exists():
		return Response({"success": False, "error": "Already in a team"}, status=403)
	serializer = TeamSerializer(data=request.data)
	if not serializer.is_valid():

		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	team = serializer.save()
	
	Member.objects.create(
		team=team,
		user=request.user,
		is_leader=True,
		is_accepted=True
	)
	
	return Response(TeamSerializer(team).data)

@api_view(["POST"])
@permission_classes([IsUserLambda, IsEmailVerified])
def join_team(request, id):
	if Member.objects.filter(user=request.user, is_accepted=True).exists():
		return Response({"success": False, "error": "Already in a team"}, status=403)
		
	team = Team.objects.filter(id=id).first()
	if not team:
		return Response({"success": False, "error": "Not found"}, status=404)
	
	members= Member.objects.filter(team=team)
	
	for member in members:
		if request.user.id == member.user_id:
			return Response({"success": False, "error": "Already in this team"}, status=403)
		
	if len(members) >= 4:
		return Response({"success": False, "error": "Team full"}, status=403)
	
	Member.objects.create(
		team=team,
		user=request.user,
		is_leader=False,
	)
	
	return Response({"success": True}, status=200)

@api_view(["POST"])
@permission_classes([IsUserLambda, IsEmailVerified])
def accept_member(request, member_id):
	member = Member.objects.filter(user=request.user).first()
	if not member.is_leader:
		return Response({"success": False, "error": "Not leader of this team"}, status=403)
	if not Member.objects.filter(id=member_id, is_accepted=False).exists():
		return Response({"success": False, "error": "Not a pending member"}, status=403)
	m = Member.objects.filter(id=member_id).first()
	if Member.objects.filter(user_id=m.user_id, is_accepted=True).exists():
		return Response({"success": False, "error": "Already in a team"}, status=403)

	m.is_accepted = True
	m.save()

	Member.objects.filter(user_id=m.user_id, is_accepted=False).delete()
	return Response({"success": True}, status=200)

@api_view(["POST"])
@permission_classes([IsUserLambda, IsEmailVerified])
def deny_member(request, member_id):
	member = Member.objects.filter(user=request.user).first()
	if not member.is_leader:
		return Response({"success": False, "error": "Not leader of this team"}, status=403)
	if not Member.objects.filter(id=member_id, is_accepted=False).exists():
		return Response({"success": False, "error": "Not a pending member"}, status=403)
	Member.objects.filter(id=member_id).delete()

	return Response({"success": True}, status=200)

@api_view(["GET"])
@permission_classes([IsUserLambda, IsEmailVerified])
def list_pending_member(request):
	member = Member.objects.filter(user=request.user).first()
	if not member.is_leader:
		return Response({"success": False, "error": "Not leader of this team"}, status=403)

	members = Member.objects.filter(team=member.team, is_accepted=False)
	return Response(MemberSerializer(members, many=True).data, status=200)
 
@api_view(["GET"])
@permission_classes([IsUserLambda, IsEmailVerified])
def list_open_teams(request):

	teams = Team.objects.annotate(
	    member_count=Count("memberships")
	).filter(
	    member_count__lt=4
	)
	
	return Response(TeamSerializer(teams, many=True).data, status=200)

@permission_classes([IsSuperUser, IsEmailVerified])
def list_all_teams(request):
	teams = Team.objects.all()
	return Response(TeamSerializer(teams, many=True).data, status=200)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsEmailVerified])
def update_team(request, id):
	team = Team.objects.filter(id=id).first()
	if not team:
		return Response({"success": False, "error": "Not found"}, status=404)
	
	if not request.user.is_superuser:
		member = Member.objects.filter(user=request.user).first()
		if not member:
			return Response({"success": False, "error": "Not in a team"}, status=403)
		
		if not member.is_leader:
			return Response({"success": False, "error": "Not team's leader"}, status=403)
	    
		if request.data.get("is_valid"):
			return Response({"success": False, "error": "Not premission to modify that"}, status=403)
 
	serializer = TeamSerializer(team, data=request.data, partial=True)
	if not serializer.is_valid():
		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	
	serializer.save()
	return Response(TeamSerializer(team).data, status=200)

@api_view(["POST"])
@permission_classes([IsUserLambda, IsEmailVerified])
def leave_team(request):
	member = Member.objects.filter(user=request.user).first()
	if not member:
		return Response({"success": False, "error": "Not in a team"}, status=403)
	team = member.team

	if member.is_leader:
		members = Member.objects.filter(team=team)
		
		for m in members:
			if m != member:
				m.is_leader = True
				m.save()
				break
	
	member.delete()
	
	members = Member.objects.filter(team=team)
	if members.count() == 0:
		team.delete()

	return Response({"success": True}, status=200)

@api_view(["POST"])
@permission_classes([IsAuthenticated, IsEmailVerified])
def kick_player(request, member_id):
	member = Member.objects.filter(id=member_id).first()
	if not member:
		return Response({"success": False, "error": "Not in a team"}, status=403)
	
	if not request.user.is_superuser:
		m = Member.objects.filter(user_id=request.user.id).first()
		if not m:
			return Response({"success": False, "error": "Not in a team"}, status=403)
	
		if not m.is_leader:
			return Response({"success": False, "error": "Not team's leader"}, status=403)
		if m.team_id != member.team_id:
			return Response({"success": False, "error": "Not in the same team"}, status=403)
		if member.is_leader:
			return Response({"success": False, "error": "You can't kick yourself"}, status=403)

	team = member.team

	if member.is_leader:
		members = Member.objects.filter(team=team)
		
		for m in members:
			if m != member:
				m.is_leader = True
				m.save()
				break
	
	member.delete()
	
	members = Member.objects.filter(team=team)
	if members.count() == 0:
		team.delete()

	return Response({"success": True}, status=200)


@api_view(["POST"])
@permission_classes([IsSuperUser, IsEmailVerified])
def change_leader(request, member_id):
	member = Member.objects.filter(id=member_id).first()
	if not member:
		return Response({"success": False, "error": "Not in a team"}, status=403)
	
	Member.objects.filter(team=member.team, is_leader=True).update(is_leader=False)
	member.is_leader = True
	member.save()
	return Response({"success": True}, status=200)

#TODO delete this after add it on websocket
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def leaderboard(request, session_id):
	game = Game.objects.get(id=session_id)
	top_teams = (
		game.teams
		.filter(is_valid=True)
		.order_by("-score")
		.values("id", "name", "score")[:10]
	)

	leaderboard = []

	current_rank = 0
	previous_elo = None

	for index, team in enumerate(top_teams, start=1):

		if team["score"] != previous_elo:
			current_rank = index

		leaderboard.append({
			"rank": current_rank,
			"name": team["name"],
			"score": team["score"],
		})

		previous_elo = team["score"]

	if request.user.is_authenticated:
		member = Member.objects.filter(user=request.user).first()
		if not member:
			me = None
		else:
			team = Team.objects.filter(id=member.team_id).first()

			rank = (
				Team.objects
				.filter(id=member.team_id, score__gt=team.score)
				.count() + 1
			)

			me = {
				"name": team.name,
				"score": team.score,
				"rank": rank
			}

	else:
		me = None

	return Response({
		"leaderboard": leaderboard,
		"team_rank": me
	})

@api_view(["GET"])
@permission_classes([IsSuperUser, IsEmailVerified])
def list_qualified(request):
	teams = Team.objects.filter(is_qualified=True)
	return Response(TeamSerializer(teams, many=True).data, status=200)