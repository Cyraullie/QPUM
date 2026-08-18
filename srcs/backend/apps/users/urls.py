from django.urls import path
from .views.auth_views import register, login
from .views.team_views import create_team, join_team, list_open_team, update_team, list_all_teams, leave_team, kick_player

urlpatterns = [
    path("login/", login),
    path("register/", register),
    
    path("create_team/", create_team),
    path("join_team/<int:id>/", join_team),
    path("list_open_teams/", list_open_team),
    path("list_teams/", list_all_teams),
    path("update_team/<int:id>/", update_team),
    path("leave_team/", leave_team),
    path("kick_player/<int:member_id>/", kick_player),
   #TODO kick member
]