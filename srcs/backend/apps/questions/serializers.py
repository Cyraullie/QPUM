from rest_framework import serializers
from .models import Pool, Question, Answer
from django.db import transaction

class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ["id", "answer"]
        read_only_fields = ["id"]

class PoolSerializer(serializers.ModelSerializer):

	class Meta:
		model = Pool
		fields = [
			"id",
		]

		extra_kwargs = {
			"id": {"read_only": True},
		}

	def create(self, validated_data):
		pool = Pool(**validated_data)
		pool.save()
		return pool


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True)

    class Meta:
        model = Question
        fields = ["id", "question", "type", "pool", "answers"]

    @transaction.atomic
    def create(self, validated_data):
        answers_data = validated_data.pop("answers", [])

        question = Question.objects.create(**validated_data)

        for answer_data in answers_data:
            Answer.objects.create(
                question=question,
                **answer_data
            )

        return question

    @transaction.atomic
    def update(self, instance, validated_data):
        answers_data = validated_data.pop("answers", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        # Si answers est fourni, on remplace toutes les anciennes réponses.
        if answers_data is not None:
            instance.answers.all().delete()

            for answer_data in answers_data:
                Answer.objects.create(
                    question=instance,
                    **answer_data
                )

        return instance




