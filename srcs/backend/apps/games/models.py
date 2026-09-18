from django.db import models
from apps.questions.models import Pool
from apps.users.models import Team

# Create your models here.


class Game(models.Model):
	STATUS_CHOICES = [
		("C", "Created"),
		("O", "Open"),
		("S", "Start"),
		("E", "End"),
	]
    
    
	code = models.CharField(
		max_length=8,
		unique=True,
		editable=False
	)
	pool = models.ForeignKey(Pool, null=True, blank=True, on_delete=models.SET_NULL, related_name="games")
	teams = models.ManyToManyField(
		Team,
		through="GameTeam",
		related_name="games"
	)
	start_date = models.DateTimeField(null=True)
	end_date = models.DateTimeField(null=True)
	max_teams = models.IntegerField(default=50)
	room = models.CharField(max_length=255, null=False, default="")
	status = models.CharField(max_length=9, choices=STATUS_CHOICES, default="C")
	
	
class GameTeam(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="game_teams")
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name="game_teams")
    life = models.IntegerField(default=4)
    score = models.IntegerField(default=0)
    is_ready = models.BooleanField(default=False)

    class Meta:
        unique_together = ("game", "team")
