from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from django.db.models import Count

from apps.users.models import Member, Team, User
from apps.games.models import Game
from apps.users.serializers import UserSerializer
from apps.users.views.autorization_views import IsSuperUser, IsUserLambda


@api_view(["GET"])
@permission_classes([IsSuperUser])
def list_users(request):
	users = User.objects.all()
	
	data = []
	
	for user in users:
		member = Member.objects.filter(user_id=user.id, is_accepted=True).first()
		data.append({
			"id": user.id,
			"username": user.username,
			"email": user.email,
			"superuser": user.is_superuser,
			"lastName": user.last_name,
			"firstName": user.first_name,
			"teamName": None if not member else member.team.name,
			"leader":  None if not member else member.is_leader
		})
 
	return Response(data, status=200)
