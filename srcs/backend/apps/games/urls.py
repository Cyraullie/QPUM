from django.urls import path
from .views.game_views import GameListCreateView

urlpatterns = [
   	path("games/", GameListCreateView.as_view()),
]