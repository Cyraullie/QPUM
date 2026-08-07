from apps.users.models import Member
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.users.serializers import TeamSerializer
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_team(request):
    print("test")
    serializer = TeamSerializer(data=request.data)
    if not serializer.is_valid():

        errors = {}
    
        for field, messages in serializer.errors.items():
            errors[field] = messages[0]
    
        return Response(errors, status=400)
    if serializer.is_valid():
        team = serializer.save()
        
        Member.objects.create(
            team=team,
            user=request.user,
            is_leader=True,
        )
    
    return Response(TeamSerializer(team).data)
        




