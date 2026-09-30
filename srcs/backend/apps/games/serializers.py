from rest_framework import serializers
from .models import Game
from django.db.models import Q
import uuid

class GameSerializer(serializers.ModelSerializer):

	start_date = serializers.DateTimeField(
		format="%d/%m/%Y %H:%M",
	)

	end_date = serializers.DateTimeField(
		format="%d/%m/%Y %H:%M",
	)

	class Meta:
		model = Game
		fields = [
			"id",
			"code",
			"pool",
			"start_date",
			"end_date",
			"max_teams",
			"room",
			"status"
		]

		extra_kwargs = {
			"id": {"read_only": True},
			"code": {"read_only": True},  # important
		}
	def validate(self, data):
		start_date = data.get("start_date")
		end_date = data.get("end_date")

		if start_date and end_date and start_date >= end_date:
			raise serializers.ValidationError({
				"end_date": "La date de fin doit être après la date de début."
			})

		return data
	def create(self, validated_data):
		game = Game.objects.create(
			**validated_data,
			code=str(uuid.uuid4())[:8].upper()
		)

		return game
	

	
