from django.db import models
from apps.questions.models import Pool, Question
from apps.users.models import Team
from django.utils import timezone
# Create your models here.


class QuestionTimer(models.Model):
    class Status(models.TextChoices):
        IDLE = "idle"
        RUNNING = "running"
        PAUSED = "paused"
        STOPPED = "stopped"

    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="timers")
    duration_seconds = models.PositiveIntegerField(default=30)
    started_at = models.DateTimeField(null=True, blank=True)
    accumulated_pause = models.FloatField(default=0)  # secondes déjà passées en pause
    paused_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.IDLE
    )

    def remaining_seconds(self, now=None):
        now = now or timezone.now()
        if self.status == self.Status.IDLE:
            return self.duration_seconds
        if self.status == self.Status.PAUSED:
            elapsed = (
                self.paused_at - self.started_at
            ).total_seconds() - self.accumulated_pause
        else:
            elapsed = (now - self.started_at).total_seconds() - self.accumulated_pause
        return max(0, self.duration_seconds - elapsed)

    def is_expired(self, now=None):
        return self.remaining_seconds(now) <= 0


class Game(models.Model):
    STATUS_CHOICES = [
        ("C", "Created"),
        ("O", "Open"),
        ("S", "Start"),
        ("E", "End"),
    ]

    code = models.CharField(max_length=8, unique=True, editable=False)
    pools = models.ManyToManyField(Pool, related_name="pools")
    teams = models.ManyToManyField(Team, through="GameTeam", related_name="games")
    start_date = models.DateTimeField(null=True)
    end_date = models.DateTimeField(null=True)
    max_teams = models.IntegerField(default=50)
    room = models.CharField(max_length=255, null=False, default="")
    status = models.CharField(max_length=9, choices=STATUS_CHOICES, default="C")
    question_timer = models.ForeignKey(
        QuestionTimer,
        blank=True,
        null=True,
        on_delete=models.SET_NULL,
        related_name="question_timer",
    )


class GameTeam(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="game_teams")
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name="game_teams")
    life = models.IntegerField(default=4)
    score = models.IntegerField(default=0)
    is_ready = models.BooleanField(default=False)
    answered = models.BooleanField(default=False)
    question_answered = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    points = models.IntegerField(default=0)

    class Meta:
        unique_together = ("game", "team")
