from rest_framework import serializers
from .models import User, Team, Member
from django.db.models import Q

class AuthSerializer(serializers.Serializer):
    code = serializers.CharField(required=False)
    error = serializers.CharField(required=False)

class UserSerializer(serializers.ModelSerializer):

    date_joined = serializers.DateTimeField(
        format="%d/%m/%Y %H:%M",
        read_only=True
    )
    
    last_login = serializers.DateTimeField(
        format="%d/%m/%Y %H:%M",
        allow_null=True,
        read_only=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "password",
            "last_login",
            "username",
            "date_joined",
            "email",
        ]

        extra_kwargs = {
            "password" : {"write_only": True},
            "id": {"read_only": True},
            "date_joined": {"read_only": True},
            "last_login": {"read_only": True},
        }

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):

        validated_data.pop("password", None)

        new_email = validated_data.get("email")

        if new_email and new_email != instance.email:
            instance.email_verified = False

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance

class TeamSerializer(serializers.ModelSerializer):
    nb_members = serializers.ReadOnlyField(source="accepted_members_count")
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = [
            "id",
            "name",
            "nb_members",
            "is_valid",
            "is_qualified",
            "is_member",
        ]

        extra_kwargs = {
            "id": {"read_only": True},
            "is_qualified": {"read_only": True},
        }

    def get_is_member(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False

        return obj.memberships.filter(
            user=request.user
        ).exists()

    def create(self, validated_data):
        team = Team(**validated_data)
        team.is_valid = True
        team.save()
        return team

class MemberSerializer(serializers.ModelSerializer):
    
    team = TeamSerializer(read_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Member
        fields = [
			"id",
			"team",
			"user",
			"is_leader",
			"is_accepted",
		]
        
        extra_kwargs = {
			"id": {"read_only": True},
		}