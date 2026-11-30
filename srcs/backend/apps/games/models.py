from django.db import models
from apps.questions.models import Pool, Question
from apps.users.models import Team
from django.utils import timezone
import datetime

from django.db.models.signals import post_save
from django.dispatch import receiver
# Create your models here.


class QuestionTimer(models.Model):
    class Status(models.TextChoices):
        IDLE = "idle"
        RUNNING = "running"
        PAUSED = "paused"
        STOPPED = "stopped"

    question = models.ForeignKey(
        Question, on_delete=models.CASCADE, related_name="timers"
    )
    duration_seconds = models.PositiveIntegerField(default=30)
    started_at = models.DateTimeField(null=True, blank=True)
    accumulated_pause = models.FloatField(default=0)
    paused_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.IDLE
    )

    answered_teams = models.ManyToManyField(
        "GameTeam",
        through="QuestionTimerAnswer",
        related_name="answered_question_timers",
        blank=True,
    )

    def record_answer(self, game_team):
        if game_team.game.question_timer_id != self.id:
            raise ValueError("This team does not belong to this timer's game.")

        answer, created = QuestionTimerAnswer.objects.get_or_create(
            question_timer=self, game_team=game_team
        )

        game_team.answered = True
        game_team.save(update_fields=["answered"])

        return answer, created

    def finalize(self, game, points_by_rank=(3, 2, 1)):
        pool_ids = list(game.pools.order_by("id").values_list("id", flat=True))

        try:
            pool_number = pool_ids.index(self.question.pool_id) + 1
        except ValueError:
            raise ValueError(
                "La pool de cette question n'appartient pas à cette partie."
            )

        answers = self.answers.select_related(
            "game_team", "game_team__points"
        ).order_by("answered_at", "id")

        answered_ids = set(answers.values_list("game_team_id", flat=True))

        # Donner des points aux trois premières équipes
        for rank, answer in enumerate(answers[:3]):
            points = answer.game_team.points
            increment = points_by_rank[rank]

            if pool_number == 1:
                points.pos_pool1_score(increment)
            elif pool_number == 2:
                points.pos_pool2_score(increment)
            else:
                raise ValueError(f"Numéro de pool non géré : {pool_number}")

        # Réinitialiser la streak des équipes qui n'ont pas répondu
        game.game_teams.exclude(id__in=answered_ids).update(streak=0)

        # Réinitialiser le statut de réponse
        game.game_teams.update(answered=False)

        # Supprimer les réponses de CE timer
        self.answers.all().delete()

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

    def get_total_questions(self) -> int:
        return sum(pool.get_total_questions() for pool in self.pools.all())


class Points(models.Model):
    POINTS_TYPE = [("A", "Average"), ("M", "Maximum")]

    last_point = models.IntegerField(default=0)
    pool1_score = models.IntegerField(default=0)
    pool2_score = models.IntegerField(default=0)
    calcul = models.CharField(max_length=9, choices=POINTS_TYPE, default="M")

    def pos_pool1_score(self, inc: int):
        self.pool1_score += inc
        self.last_point += inc
        self.save(update_fields=["pool1_score", "last_point"])

    def pos_pool2_score(self, inc: int):
        self.pool2_score += inc
        self.last_point += inc
        self.save(update_fields=["pool2_score", "last_point"])

    def inc_pool1_score(self, inc: int):
        self.pool1_score += inc
        self.last_point = inc
        self.save(update_fields=["pool1_score", "last_point"])

    def inc_pool2_score(self, inc: int):
        self.pool2_score += inc
        self.last_point = inc
        self.save(update_fields=["pool2_score", "last_point"])

    def remove_last_pool1_point(self):
        self.pool1_score -= self.last_point
        self.save(update_fields=["pool1_score"])

    def remove_last_pool2_point(self):
        self.pool2_score -= self.last_point
        self.save(update_fields=["pool2_score"])

    def get_score_p1(self, t_q_pool1):
        if t_q_pool1 <= 0:
            return 0
        return (self.gameteam.question_answered_pool1 / t_q_pool1) * self.pool1_score

    def get_score_p2(self, t_q_pool2):
        if t_q_pool2 <= 0:
            return 0
        return (self.gameteam.question_answered_pool2 / t_q_pool2) * self.pool2_score

    def get_points(self, counter_questions):
        if len(counter_questions) >= 2:
            t_q_pool1 = counter_questions[0]
            t_q_pool2 = counter_questions[1]
        else:
            t_q_pool1 = counter_questions[0] if len(counter_questions) >= 1 else 0
            t_q_pool2 = 0

        if t_q_pool2 == 0:
            return self.get_score_p1(t_q_pool1)
        else:
            return self.get_score_p2(t_q_pool2)


class GameTeam(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="game_teams")
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name="game_teams")
    life = models.IntegerField(default=4)
    score = models.IntegerField(default=0)
    is_ready = models.BooleanField(default=False)
    answered = models.BooleanField(default=False)
    question_answered_pool1 = models.IntegerField(default=0)
    question_answered_pool2 = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    points = models.OneToOneField(Points, on_delete=models.CASCADE)
    complain_question = models.BooleanField(default=True)
    complain_answer = models.BooleanField(default=True)

    class Meta:
        unique_together = ("game", "team")

    def save(self, *args, **kwargs):
        is_new = self._state.adding

        if is_new and self.game_id:
            game = Game.objects.get(pk=self.game_id)

            if game.start_date:
                game_time = timezone.localtime(game.start_date).time()

                if game_time == datetime.time(13, 30):
                    if not self.points_id:
                        self.points = Points.objects.create(calcul="A")
                    else:
                        self.points.calcul = "A"
                        self.points.save(update_fields=["calcul"])

        if not self.points_id:
            self.points = Points.objects.create()

        super().save(*args, **kwargs)


class QuestionTimerAnswer(models.Model):
    question_timer = models.ForeignKey(
        QuestionTimer, on_delete=models.CASCADE, related_name="answers"
    )

    game_team = models.ForeignKey(
        GameTeam, on_delete=models.CASCADE, related_name="timer_answers"
    )

    answered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["answered_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["question_timer", "game_team"],
                name="unique_question_timer_answer",
            )
        ]

def get_game_leaderboards(game):
    game_teams = list(
        GameTeam.objects
        .filter(game=game)
        .select_related("team", "points")
    )

    pools = list(game.pools.order_by("id"))

    if len(pools) < 2:
        raise ValueError("La partie doit contenir deux pools.")

    total_pool1 = pools[0].questions.count()
    total_pool2 = pools[1].questions.count()

    pool1 = []
    pool2 = []

    for game_team in game_teams:
        score1 = game_team.points.get_score_p1(total_pool1)
        score2 = game_team.points.get_score_p2(total_pool2)

        pool1.append({
            "team_id": game_team.team_id,
            "team": game_team.team.name,
            "score": score1,
        })

        pool2.append({
            "team_id": game_team.team_id,
            "team": game_team.team.name,
            "score": score2,
        })

    def assign_ranks(teams, key):
        teams.sort(key=lambda x: x[key], reverse=True)

        previous_score = object()
        current_rank = 0

        for index, team in enumerate(teams):
            if team[key] != previous_score:
                current_rank = index + 1
                previous_score = team[key]

            team["rank"] = current_rank

        return teams

    # Classements individuels
    pool1 = assign_ranks(pool1, "score")
    pool2 = assign_ranks(pool2, "score")

    ranks1 = {
        team["team_id"]: team["rank"]
        for team in pool1
    }

    ranks2 = {
        team["team_id"]: team["rank"]
        for team in pool2
    }

    scores1 = {
        team["team_id"]: team["score"]
        for team in pool1
    }

    scores2 = {
        team["team_id"]: team["score"]
        for team in pool2
    }

    # Moyenne des rangs des deux pools (calcul de 13h30)
    average = []

    for game_team in game_teams:
        rank1 = ranks1[game_team.team_id]
        rank2 = ranks2[game_team.team_id]

        average.append({
            "team_id": game_team.team_id,
            "team": game_team.team.name,
            "rank_pool1": rank1,
            "rank_pool2": rank2,
            "average_rank": (rank1 + rank2) / 2,
        })

    average.sort(key=lambda x: x["average_rank"])

    previous_rank = None
    current_rank = 0

    for index, team in enumerate(average):
        if team["average_rank"] != previous_rank:
            current_rank = index + 1
            previous_rank = team["average_rank"]

        team["rank"] = current_rank

    # Fusion des deux classements par moyenne des rangs
    general = []

    max_rank = max(len(pool1), len(pool2))

    for index in range(max_rank):
        if index < len(pool1):
            team = pool1[index]
            general.append({
                "team_id": team["team_id"],
                "team": team["team"],
                "pool": 1,
                "rank": team["rank"],
            })

        if index < len(pool2):
            team = pool2[index]
            general.append({
                "team_id": team["team_id"],
                "team": team["team"],
                "pool": 2,
                "rank": team["rank"],
            })

    print("POOL 1:", pool1)
    print("POOL 2:", pool2)
    print("AVERAGE:", average)
    print("GENERAL:", general)

    return {
        "pool1": pool1,
        "pool2": pool2,
        "average": average,
        "general": general,
    }