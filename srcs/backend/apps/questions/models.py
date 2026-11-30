from django.db import models

class Pool(models.Model):
    def __str__(self):
        return self.id


    def get_total_questions(self) -> int:
        return self.questions.count()
class Question(models.Model):
    TYPES_CHOICES = [
        ("open", "Open"),
        ("qcm", "QCM"),
        ("image", "Image"),
    ]
    
    question = models.TextField()
    type = models.CharField(max_length=10, choices=TYPES_CHOICES, default="open")
    pool = models.ForeignKey(Pool, on_delete=models.CASCADE, related_name="questions")
        
    def get_answers(self):
        return self.answers.all()


class Answer(models.Model):
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    answer = models.TextField()

    def __str__(self):
        return self.answer