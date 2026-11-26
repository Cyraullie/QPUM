from django.db import models
from django.contrib.auth.models import AbstractUser

from django.conf import settings
import uuid


class User(AbstractUser):
    email = models.EmailField(unique=True)
    username = models.CharField(max_length=30, unique=True)
    email_verified = models.BooleanField(default=False)
    is_regie = models.BooleanField(default=False)


class Team(models.Model):
    name = models.CharField(max_length=30, unique=True)
    members = models.ManyToManyField(
        User,
        through="Member",
        related_name="teams",
    )
    is_valid = models.BooleanField(default=False)
    is_qualified = models.BooleanField(default=False)

    @property
    def accepted_members_count(self):
        return self.memberships.filter(is_accepted=True).count()

    def __str__(self):
        return self.name
    



class Member(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    is_leader = models.BooleanField(default=False)
    is_accepted = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username} - {self.team.name}"


class EmailVerification(models.Model):

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="email_verification"
    )
    search_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    code_hash = models.CharField(default="", max_length=255)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    last_sent = models.DateTimeField()


class PasswordReset(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="password_resets",
    )
    token_hash = models.CharField(max_length=256)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Password reset - {self.user.email}"


class DiscordTeamSync(models.Model):
    team = models.OneToOneField(
        Team,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="discord_sync",
    )

    # Identifiant conservé même si l'équipe est supprimée
    external_team_id = models.PositiveIntegerField(unique=True)
    team_name = models.CharField(max_length=30)

    role_id = models.CharField(max_length=30, blank=True)
    category_id = models.CharField(max_length=30, blank=True)
    channel_id = models.CharField(max_length=30, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.team_name