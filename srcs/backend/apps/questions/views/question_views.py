from apps.questions.models import Pool, Question
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.questions.serializers import QuestionSerializer
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from apps.users.views.autorization_views import IsSuperUser, IsUserLambda


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsSuperUser])
def create_question(request):
	print(request.data)
	serializer = QuestionSerializer(data=request.data)
	if not serializer.is_valid():

		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	if serializer.is_valid():
		pool = serializer.save()
	
	return Response(QuestionSerializer(pool).data)