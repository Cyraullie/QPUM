from django.db import models

class Pool(models.Model):
    name = models.CharField(max_length=128, unique=True)

class Question(models.Model):
    TYPES_CHOICES = [
        ("open", "Open"),
        ("qcm", "QCM"),
        ("image", "Image"),
    ]
    
    question = models.TextField()
    answer = models.TextField()
    type = models.CharField(max_length=10, choices=TYPES_CHOICES, default="open")
    pool = models.ForeignKey(Pool, blank=True, null=True, on_delete=models.SET_NULL, related_name="questions")
        
