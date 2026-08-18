from rest_framework import serializers
from .models import Pool

class PoolSerializer(serializers.ModelSerializer):

    class Meta:
        model = Pool
        fields = [
            "id",
            "name",
        ]

        extra_kwargs = {
            "id": {"read_only": True},
        }

    def create(self, validated_data):
        pool = Pool(**validated_data)
        pool.name = validated_data.pop("name")
        pool.save()
        return pool

    def update(self, instance, validated_data):
        
        validated_data.pop("name", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
    
        instance.save()
        return instance



