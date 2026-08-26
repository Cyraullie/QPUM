from django.db import models
from apps.questions.models import Pool
from apps.users.models import Team

# Create your models here.
class Game(models.Model):
    code = models.CharField(
        max_length=8,
        unique=True,
        editable=False
    )
    pool = models.ForeignKey(Pool, on_delete=models.CASCADE, related_name="games")
    teams = models.ManyToManyField(Team)
    start_date = models.DateTimeField(null=True)
    end_date = models.DateTimeField(null=True)
    
    
