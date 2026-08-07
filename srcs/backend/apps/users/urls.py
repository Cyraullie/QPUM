from django.urls import path
from .views.auth_views import register, login
from .views.team_views import create_team, join_team

urlpatterns = [
    path("login/", login),
    path("register/", register),
    
    path("create_team/", create_team),
    path("join_team/<str:name>/", join_team),
   
]