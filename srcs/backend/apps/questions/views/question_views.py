from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.questions.models import Question, Pool
from apps.games.models import Game
from apps.questions.serializers import QuestionSerializer
from apps.users.views.autorization_views import IsSuperUser
from apps.users.views.verification_views import IsEmailVerified


class QuestionListCreateView(APIView):

    def get_permissions(self):
        if self.request.method in ["POST", "GET"]:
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
    data = request.data.copy()

    # Compatibilité avec ton ancien format pool_id.
    if "pool_id" in data and "pool" not in data:
        data["pool"] = data.pop("pool_id")

    serializer = QuestionSerializer(data=data)

    if not serializer.is_valid():
        errors = {
            field: messages[0]
            for field, messages in serializer.errors.items()
        }
        return Response(errors, status=400)

    question = serializer.save()

    return Response(
        QuestionSerializer(question).data,
        status=201
    )


def list_question(request):
    pools = Pool.objects.all()
    data = []

    for pool in pools:
        games = Game.objects.filter(pools=pool)

        data.append({
            "id": pool.id,
            "games": list(games.values("id")),
            "questions": QuestionSerializer(
                pool.questions.all(),
                many=True
            ).data,
        })

    return Response(data, status=200)


@api_view(["PATCH"])
@permission_classes([IsSuperUser, IsEmailVerified])
def update_question(request, question_id):

    question = Question.objects.filter(id=question_id).first()

    if question is None:
        return Response({"error": "Not found"}, status=404)

    data = request.data.copy()

    # Compatibilité avec ton ancien format pool_id.
    if "pool_id" in data and "pool" not in data:
        data["pool"] = data.pop("pool_id")

    if not any(
        field in data
        for field in ["question", "type", "pool", "answers"]
    ):
        return Response(
            {"error": "Missing information"},
            status=400
        )

    serializer = QuestionSerializer(
        question,
        data=data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=200)

    return Response(serializer.errors, status=400)


@api_view(["DELETE"])
@permission_classes([IsSuperUser, IsEmailVerified])
def delete_question(request, question_id):

    question = Question.objects.filter(id=question_id).first()

    if not question:
        return Response({"success": False}, status=404)

    question.delete()

    return Response({"success": True}, status=200)