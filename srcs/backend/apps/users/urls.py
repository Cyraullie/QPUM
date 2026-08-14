from django.urls import path
from .views.auth_views import register, login
from .views.team_views import create_team, join_team, list_open_team

urlpatterns = [
    path("login/", login),
    path("register/", register),
    
    path("create_team/", create_team),
    path("join_team/<int:id>/", join_team),
    path("list_teams/", list_open_team),
   
]