from apps.questions.models import Pool, Question
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from apps.questions.serializers import PoolSerializer
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from apps.users.views.autorization_views import IsSuperUser, IsUserLambda
from apps.users.views.verification_views import IsEmailVerified


@api_view(["POST"])
@permission_classes([IsSuperUser, IsEmailVerified])
def create_pool(request):
	serializer = PoolSerializer(data=request.data)
	if not serializer.is_valid():

		errors = {}
	
		for field, messages in serializer.errors.items():
			errors[field] = messages[0]
	
		return Response(errors, status=400)
	if serializer.is_valid():
		pool = serializer.save()
	
	return Response(PoolSerializer(pool).data)

@api_view(["PATCH"])
@permission_classes([IsSuperUser, IsEmailVerified])
def update_pool(request, pool_id):
	if not "name" in request.data:
		return Response(
			{"error": "Missing information"},
			status=400
		)
	
	pool = Pool.objects.filter(id=pool_id).first()
	serializer = PoolSerializer(pool, data=request.data, partial=True)
	if serializer.is_valid():
		serializer.save()
		return Response(serializer.data)
	return Response(serializer.errors, status=400)



@api_view(["DELETE"])
@permission_classes([IsSuperUser, IsEmailVerified])
def delete_pool(request, pool_id):
	pool = Pool.objects.filter(id=pool_id).first()
	if not pool:
		return Response({"success": False}, status=404)
	pool.delete()
	return Response({"success": True}, status=200)