from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    email = models.EmailField(unique=True)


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