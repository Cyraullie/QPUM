from django.urls import path
from .views.auth_views import register, login, logout
from .views.team_views import (
    TeamListCreateView,
    list_qualified,
    leaderboard,
    accept_member,
    deny_member,
    change_leader,
    join_team,
    list_open_teams,
    update_team,
    leave_team,
    kick_player,
)
from .views.user_views import (
    list_users,
    verification_status,
    profile,
    super_user,
    delete_user,
    delete_me,
    update_me,
    change_password,
    list_team_pending,
)
from .views.verification_views import send_code, validate_code

urlpatterns = [
    path("login/", login),
    path("logout/", logout),
    path("register/", register),
    path("email_send/", send_code),
    path("token_verify/", validate_code),
    path("teams/", TeamListCreateView.as_view()),
    path("teams/<int:id>/join/", join_team),
    path("teams/open/", list_open_teams),
    path("teams/<int:id>/", update_team),
    path("teams/leave/", leave_team),
    path("teams/members/<int:member_id>/kick/", kick_player),
    path("teams/members/<int:member_id>/change_leader/", change_leader),
    path("teams/members/<int:member_id>/accept/", accept_member),
    path("teams/members/<int:member_id>/deny/", deny_member),
    path("teams/leaderboard/<int:session_id>/", leaderboard),
    path("teams/qualified/", list_qualified),
    path("users/", list_users),
    path("users/<int:user_id>/", super_user),
    path("users/<int:user_id>/delete/", delete_user),
    path("users/delete/", delete_me),
    path("users/update/", update_me),
    path("users/password/", change_password),
    path("users/verification_status/", verification_status),
    path("users/me/", profile),
    path("users/teams/", list_team_pending),
    #TODO add list of all leader like accountT from front
]
