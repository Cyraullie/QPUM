from django.urls import path
from .views.pool_views import create_pool
from .views.question_views import create_question

urlpatterns = [
   path("create_pool/", create_pool),
   
   path("create_question/", create_question),
]