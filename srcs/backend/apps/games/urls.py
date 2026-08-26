from django.urls import path
from .views.game_views import GameListCreateView, join_game

urlpatterns = [
   	path("games/", GameListCreateView.as_view()),
    path("games/<str:code>/join/", join_game),
]