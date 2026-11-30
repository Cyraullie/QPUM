from datetime import datetime, date
from django.utils import timezone
from rest_framework import serializers
from .models import Game, GameTeam, QuestionTimer
import uuid

EVENT_DATE = date(2026, 11, 28)


class GameSerializer(serializers.ModelSerializer):
    start_date = serializers.TimeField(
        format="%H:%M", input_formats=["%H:%M"], write_only=True
    )
    end_date = serializers.TimeField(
        format="%H:%M", input_formats=["%H:%M"], write_only=True
    )

    start_time = serializers.SerializerMethodField()
    end_time = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = [
            "id",
            "code",
            "pools",
            "start_date",
            "end_date",
            "start_time",
            "end_time",
            "max_teams",
            "room",
            "status",
        ]
        extra_kwargs = {
            "id": {"read_only": True},
            "code": {"read_only": True},
        }

    def get_start_time(self, obj):
        return timezone.localtime(obj.start_date).strftime("%H:%M")

    def get_end_time(self, obj):
        return timezone.localtime(obj.end_date).strftime("%H:%M")

    def validate(self, data):
        start_time = data.get("start_date")
        end_time = data.get("end_date")

        if start_time and end_time and start_time >= end_time:
            raise serializers.ValidationError(
                {"end_date": "L'heure de fin doit être après l'heure de début."}
            )

        return data

    def _combine(self, time_value):
        naive = datetime.combine(EVENT_DATE, time_value)
        return timezone.make_aware(naive) if timezone.is_naive(naive) else naive

    def create(self, validated_data):
        pools = validated_data.pop("pools")
        validated_data["start_date"] = self._combine(validated_data["start_date"])
        validated_data["end_date"] = self._combine(validated_data["end_date"])
        game = Game.objects.create(**validated_data, code=str(uuid.uuid4())[:8].upper())
        game.pools.set(pools)
        return game

    def update(self, instance, validated_data):
        pools = validated_data.pop("pools", None)
        if "start_date" in validated_data:
            validated_data["start_date"] = self._combine(validated_data["start_date"])
        if "end_date" in validated_data:
            validated_data["end_date"] = self._combine(validated_data["end_date"])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if pools is not None:
            instance.pools.set(pools)
        return instance


class GameTeamSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source="team.name", read_only=True)
    class Meta:
        model = GameTeam
        fields = ["id", "game_id", "team_id", "team_name", "is_ready", "life", "score", "complain_answer", "complain_question"]

        extra_kwargs = {
            "id": {"read_only": True},
            "game_id": {"read_only": True},
            "team_id": {"read_only": True},
        }


#class QuestionTimerSerializer(serializers.ModelSerializer):
#    class Meta:
#        model = QuestionTimer
#        exclude = ["id", "question"]
#
#        extra_kwargs = {"id": {"read_only": True}, "question": {"read_only": True}}

class QuestionTimerSerializer(serializers.ModelSerializer):
    server_now_ms = serializers.SerializerMethodField()

    class Meta:
        model = QuestionTimer
        exclude = ["id", "question"]

        extra_kwargs = {
            "id": {"read_only": True},
            "question": {"read_only": True}
        }

    def get_server_now_ms(self, obj):
        return int(timezone.now().timestamp() * 1000)