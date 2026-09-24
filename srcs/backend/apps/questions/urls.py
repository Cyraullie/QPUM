from django.urls import path
from .views.pool_views import create_pool, update_pool, delete_pool
from .views.question_views import QuestionListCreateView, update_question, delete_question

urlpatterns = [
   path("pools/", create_pool),
   path("pools/<int:pool_id>/update/", update_pool),
   path("pools/<int:pool_id>/delete/", delete_pool),
   
   path("questions/", QuestionListCreateView.as_view()),
   path("questions/<int:question_id>/update/", update_question),
   path("questions/<int:question_id>/delete/", delete_question),
]