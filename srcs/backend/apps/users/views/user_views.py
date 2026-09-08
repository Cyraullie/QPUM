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
			"teamName": None if not member else member.team.name,
			"leader":  None if not member else member.is_leader
		})

	return Response(data, status=200)


@api_view(["POST"])
@permission_classes([IsSuperUser])
def super_user(request, user_id):
	user = User.objects.filter(id=user_id).first()
	if not user:
		return Response({"success": False}, status=404)
	if user.is_superuser:
		user.is_superuser = False
	else:
		user.is_superuser = True
	user.save()
	return Response({"success": True}, status=200)

def check_num_admin():
    nb = User.objects.filter(is_superuser=True).count()
    return nb > 1

@api_view(["DELETE"])
@permission_classes([IsSuperUser])
def delete_user(request, user_id):
	user = User.objects.filter(id=user_id).first()
	if not user:
		return Response({"success": False}, status=404)
	if user.is_superuser:
		if not check_num_admin():
			return Response({"success": False}, status=403)
	user.delete()
	return Response({"success": True}, status=200)
    
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_me(request):
	user = User.objects.filter(id=request.user.id).first()
	if not user:
		return Response({"success": False}, status=404)
	if user.is_superuser:
		if not check_num_admin():
			return Response({"success": False}, status=403)
	user.delete()
	return Response({"success": True}, status=200)
 




