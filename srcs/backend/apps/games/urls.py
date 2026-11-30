from django.urls import path
from .views.game_views import GameListCreateView, GameDetailView, health_check, join_game, unregister_game, update_game, delete_game

urlpatterns = [
   	path("games/", GameListCreateView.as_view()),
    path("games/<int:game_id>/", GameDetailView.as_view()),
    path("games/<str:code>/join/", join_game),
    path("games/<str:code>/unjoin/", unregister_game),
    path("health/", health_check),
]