from django.urls import path
from .views.game_views import GameListCreateView, join_game, unregister_game, update_game

urlpatterns = [
   	path("games/", GameListCreateView.as_view()),
    path("games/<str:code>/join/", join_game),
    path("games/<str:code>/unjoin/", unregister_game),
    path("games/<int:game_id>/", update_game),
]