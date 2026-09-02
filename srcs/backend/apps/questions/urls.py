from django.urls import path
from .views.pool_views import create_pool
from .views.question_views import QuestionListCreateView

urlpatterns = [
   path("pools/", create_pool),
   
   path("questions/", QuestionListCreateView.as_view())
]