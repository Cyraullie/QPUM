from rest_framework.views import APIView
from apps.questions.models import Question, Pool
from apps.games.models import Game
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.questions.serializers import QuestionSerializer
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from apps.users.views.autorization_views import IsSuperUser, IsUserLambda
from apps.users.views.verification_views import IsEmailVerified


class QuestionListCreateView(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [
                IsSuperUser(),
                IsEmailVerified()
            ]

        if self.request.method == "GET":
            return [
                IsSuperUser(),
                IsEmailVerified()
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
		question = serializer.save()
	
	return Response(QuestionSerializer(question).data)

def list_question(request):
	pools = Pool.objects.all()
	data = []
	for pool in pools:
		games = Game.objects.filter(pool=pool).all()
		data.append({
			"pool": pool.id,
			"games": list(
       			games.values(
					"id"
       			)
          	),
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

@api_view(["PATCH"])
@permission_classes([IsSuperUser, IsEmailVerified])
def update_question(request, question_id):
	if not ("question" in request.data or "answer" in request.data or "pool_id" in request.data):
		return Response(
			{"error": "Missing information"},
			status=400
		)
	
	question = Question.objects.filter(id=question_id).first()
	if question is None:
		return Response({"error": "Not found"}, status=404)
	serializer = QuestionSerializer(question, data=request.data, partial=True)
	if serializer.is_valid():
		serializer.save()
		return Response(serializer.data)
	return Response(serializer.errors, status=400)



@api_view(["DELETE"])
@permission_classes([IsSuperUser, IsEmailVerified])
def delete_question(request, question_id):
	question = Question.objects.filter(id=question_id).first()
	if not question:
		return Response({"success": False}, status=404)
	question.delete()
	return Response({"success": True}, status=200)