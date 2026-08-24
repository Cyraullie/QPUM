from rest_framework.views import APIView
from apps.questions.models import Question, Pool
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.questions.serializers import QuestionSerializer
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from apps.users.views.autorization_views import IsSuperUser, IsUserLambda


class QuestionListCreateView(APIView):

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
        return list_question(request)

    def post(self, request):
        return create_question(request)

def create_question(request):
	serializer = QuestionSerializer(data=request.data)
	if not serializer.is_valid():

		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	if serializer.is_valid():
		pool = serializer.save()
	
	return Response(QuestionSerializer(pool).data)

def list_question(request): #TODO pool and question in pool
	pools = Pool.objects.all()
	data = []
	for pool in pools:
		data.append({
			"pool": pool.name,
			"questions": list(
				pool.questions.values(
					"id",
					"question",
					"answer",
					"type",
				)
			),
		})

	return Response(data, status=200)