from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from django.contrib.auth.hashers import check_password
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import validate_password
from django.db.models import Count

from apps.users.models import Member, Team, User
from apps.games.models import Game
from apps.users.serializers import UserSerializer
from apps.users.views.autorization_views import IsSuperUser, IsUserLambda
from apps.users.views.verification_views import IsEmailVerified

from apps.users.services import delete_user_account

@api_view(["GET"])
@permission_classes([IsSuperUser, IsEmailVerified])
def list_users(request):
    users = User.objects.all()

    data = []

    for user in users:
        member_me = Member.objects.filter(user=user).first()

        data_m = []
        if not user.is_superuser:
            if member_me is not None:
                if member_me.team_id is not None:
                    team = Member.objects.filter(user=user).first().team
                    members = Member.objects.filter(team=team)
                    for member in members:
                        data_m.append(
                            {
                                "id": member.user.id,
                                "member_id": member.id,
                                "username": member.user.username,
                                "is_leader": member.is_leader,
                                "is_pending": True if not member.is_accepted else False,
                            }
                        )

        data.append(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_superuser": user.is_superuser,
                "is_regie": user.is_regie,
                "is_leader": False if not member_me else member_me.is_leader,
                "team": (
                    None
                    if user.is_superuser or member_me is None
                    else {"name": team.name, "members": data_m, "is_qualified": team.is_qualified, "id": team.id}
                ),
            }
        )
    return Response(data, status=200)


@api_view(["POST"])
@permission_classes([IsSuperUser, IsEmailVerified])
def super_user(request, user_id):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return Response({"success": False}, status=404)
    if user.is_superuser:
        if not check_num_admin():
            return Response({"success": False}, status=403)
        user.is_superuser = False
    else:
        user.is_superuser = True
    user.save()
    return Response({"is_superuser": user.is_superuser}, status=200)


def check_num_admin():
    nb = User.objects.filter(is_superuser=True).count()
    return nb > 1


@api_view(["DELETE"])
@permission_classes([IsSuperUser, IsEmailVerified])
def delete_user(request, user_id):
    user = User.objects.filter(id=user_id).first()
    if not user:
        return Response({"success": False}, status=404)
    if user.is_superuser:
        if not check_num_admin():
            return Response({"success": False}, status=403)
    delete_user_account(user)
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
    delete_user_account(user)
    return Response({"success": True}, status=200)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_me(request):
    if not ("username" in request.data or "email" in request.data):
        return Response({"error": "Missing information"}, status=400)

    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def change_password(request):
    old_password = request.data.get("old_password")
    new_password = request.data.get("new_password")
    new_password2 = request.data.get("new_password2")

    if not old_password:
        return Response(
            {"error": "Old password required"}, status=status.HTTP_400_BAD_REQUEST
        )

    if check_password(old_password, request.user.password):
        if not new_password:
            return Response(
                {"error": "Password required"}, status=status.HTTP_400_BAD_REQUEST
            )

        if not new_password2:
            return Response(
                {"error": "Password2 required"}, status=status.HTTP_400_BAD_REQUEST
            )

        if new_password == new_password2:
            try:
                user = User.objects.get(id=request.user.id)
                validate_password(new_password, user)
                user.set_password(new_password)
                user.save()
                return Response({"valid": True}, status=200)

            except ValidationError as e:
                for error in e.messages:
                    return Response(
                        {"error": (f"Password validation error: {error}")}, status=400
                    )

        else:
            return Response({"error": "Not the same password"}, status=400)
    else:
        return Response(
            {"error": "Old password incorrect"}, status=status.HTTP_400_BAD_REQUEST
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def verification_status(request):
    return Response({"email_verified": request.user.email_verified})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile(request):
    data = {}
    user = User.objects.filter(id=request.user.id).first()
    member_me = Member.objects.filter(user=user, is_accepted=True).first()

    data_m = []
    if not user.is_superuser:
        if member_me is not None:
            if member_me.team_id is not None:
                
                team = Member.objects.filter(user=user, is_accepted=True).first().team
                members = Member.objects.filter(team=team)
                for member in members:
                    data_m.append(
                        {
                            "id": member.user.id,
                            "member_id": member.id,
                            "username": member.user.username,
                            "is_leader": member.is_leader,
                            "is_pending": True if not member.is_accepted else False,
                        }
                    )

    data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_superuser": user.is_superuser,
        "is_regie": user.is_regie,
        "is_leader": False if not member_me else member_me.is_leader,
        "team": (
            None
            if user.is_superuser or member_me is None
            else {"name": team.name, "members": data_m, "is_qualified": team.is_qualified, "id": team.id}
        ),
    }
    

    return Response(data, status=200)


@api_view(["GET"])
@permission_classes([IsUserLambda, IsEmailVerified])
def list_team_pending(request):
    data = []
    members = Member.objects.filter(user=request.user, is_accepted=False)

    for member in members:
        data.append({"id": member.team.id, "name": member.team.name})
    return Response(data, status=200)

@api_view(["GET"])
@permission_classes([IsSuperUser, IsEmailVerified])
def list_leader(request):
    leaders = (
        Member.objects.filter(is_leader=True, is_accepted=True)
        .select_related("user", "team")
    )

    data = []
    for leader in leaders:
        members = Member.objects.filter(team=leader.team).select_related("user")
        data.append(
            {
                "id": leader.user.id,
                "username": leader.user.username,
                "email": leader.user.email,
                "is_superuser": leader.user.is_superuser,
                "is_regie": leader.user.is_regie,
                "is_leader": True,
                "team": {
                    "id": leader.team.id,
                    "name": leader.team.name,
                    "is_qualified": leader.team.is_qualified,
                    "members": [
                        {
                            "id": m.user.id,
                            "member_id": m.id,
                            "username": m.user.username,
                            "is_leader": m.is_leader,
                            "is_pending": not m.is_accepted,
                        }
                        for m in members
                    ],
                },
            }
        )
    return Response(data, status=200)