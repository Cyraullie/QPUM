from django.db import models
from django.contrib.auth.models import AbstractUser

import uuid

class User(AbstractUser):
    email = models.EmailField(unique=True)
    email_verified = models.BooleanField(default=False)
    is_regie = models.BooleanField(default=False)


class Team(models.Model):
    name = models.CharField(max_length=128, unique=True)
    members = models.ManyToManyField(
        User,
        through="Member",
        related_name="teams",
    )
    is_valid = models.BooleanField(default=False)
    is_qualified = models.BooleanField(default=False)

    def __str__(self):
        return self.name


class Member(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="memberships",
        unique=True
    )
    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    is_leader = models.BooleanField(default=False)
    is_accepted = models.BooleanField(default=False)

    class Meta:
        unique_together = ("user", "team")

    def __str__(self):
        return f"{self.user.username} - {self.team.name}"
    

class EmailVerification(models.Model):
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="email_verification")
    search_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    code_hash = models.CharField(default = "", max_length=255)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default = 0)
    last_sent = models.DateTimeField()