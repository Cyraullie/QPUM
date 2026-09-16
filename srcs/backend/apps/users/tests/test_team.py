from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from apps.users.models import Team, Member
from apps.games.models import Game
from apps.questions.models import Pool

User = get_user_model()


class TeamTestsBase(APITestCase):
	"""Classe de base avec des helpers communs pour créer users/teams/members."""

	def create_user(self, username="user", is_superuser=False, email_verified=True):
		user = User.objects.create_user(
			username=username, password="pass1234", email=f"{username}@test.com"
		)
		user.is_superuser = is_superuser
		if hasattr(user, "email_verified"):
			user.email_verified = email_verified
		user.save()
		return user

	def create_team_with_leader(self, leader, name="Team A"):
		team = Team.objects.create(name=name)
		Member.objects.create(team=team, user=leader, is_leader=True, is_accepted=True)
		return team


class CreateTeamTests(TeamTestsBase):

	def setUp(self):
		self.user = self.create_user("leader")
		self.client.force_authenticate(user=self.user)

	def test_create_team_success(self):
		response = self.client.post("/users/teams/", {"name": "Dream Team"})
		self.assertEqual(response.status_code, 200)
		self.assertTrue(Team.objects.filter(name="Dream Team").exists())
		self.assertTrue(
			Member.objects.filter(user=self.user, is_leader=True, is_accepted=True).exists()
		)

	def test_create_team_already_in_a_team(self):
		team = self.create_team_with_leader(self.user)
		response = self.client.post("/users/teams/", {"name": "Second Team"})
		self.assertEqual(response.status_code, 403)

	def test_create_team_invalid_data(self):
		response = self.client.post("/users/teams/", {"name": ""})
		self.assertEqual(response.status_code, 400)

	def test_create_team_unauthenticated(self):
		self.client.force_authenticate(user=None)
		response = self.client.post("/users/teams/", {"name": "Team X"})
		self.assertEqual(response.status_code, 401)


class ListAllTeamsTests(TeamTestsBase):

	def setUp(self):
		self.superuser = self.create_user("admin", is_superuser=True)
		self.user = self.create_user("lambda")
		Team.objects.create(name="Team A")
		Team.objects.create(name="Team B")

	def test_list_teams_as_superuser(self):
		self.client.force_authenticate(user=self.superuser)
		response = self.client.get("/users/teams/")
		self.assertEqual(response.status_code, 200)
		self.assertEqual(len(response.data), 2)

	def test_list_teams_as_lambda_forbidden(self):
		self.client.force_authenticate(user=self.user)
		response = self.client.get("/users/teams/")
		self.assertEqual(response.status_code, 403)


class JoinTeamTests(TeamTestsBase):

	def setUp(self):
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)
		self.user = self.create_user("joiner")
		self.client.force_authenticate(user=self.user)

	def test_join_team_success(self):
		response = self.client.post(f"/users/teams/{self.team.id}/join/")
		self.assertEqual(response.status_code, 200)
		self.assertTrue(
			Member.objects.filter(team=self.team, user=self.user, is_accepted=False).exists()
		)

	def test_join_team_not_found(self):
		response = self.client.post("/users/teams/9999/join/")
		self.assertEqual(response.status_code, 404)

	def test_join_team_already_in_this_team(self):
		Member.objects.create(team=self.team, user=self.user, is_accepted=False)
		response = self.client.post(f"/users/teams/{self.team.id}/join/")
		self.assertEqual(response.status_code, 403)

	def test_join_team_already_in_another_team(self):
		other_team = Team.objects.create(name="Other")
		Member.objects.create(team=other_team, user=self.user, is_accepted=True)
		response = self.client.post(f"/users/teams/{self.team.id}/join/")
		self.assertEqual(response.status_code, 403)

	def test_join_team_full(self):
		for i in range(3):
			u = self.create_user(f"member{i}")
			Member.objects.create(team=self.team, user=u, is_accepted=True)
		response = self.client.post(f"/users/teams/{self.team.id}/join/")
		self.assertEqual(response.status_code, 403)


class AcceptDenyMemberTests(TeamTestsBase):

	def setUp(self):
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)
		self.applicant = self.create_user("applicant")
		self.pending = Member.objects.create(
			team=self.team, user=self.applicant, is_accepted=False
		)
		self.client.force_authenticate(user=self.leader)

	def test_accept_member_success(self):
		response = self.client.post(f"/users/teams/members/{self.pending.id}/accept/")
		self.assertEqual(response.status_code, 200)
		self.pending.refresh_from_db()
		self.assertTrue(self.pending.is_accepted)

	def test_accept_member_not_leader(self):
		other_user = self.create_user("notleader")
		Member.objects.create(team=self.team, user=other_user, is_accepted=True)
		self.client.force_authenticate(user=other_user)
		response = self.client.post(f"/users/teams/members/{self.pending.id}/accept/")
		self.assertEqual(response.status_code, 403)

	def test_accept_member_not_pending(self):
		self.pending.is_accepted = True
		self.pending.save()
		response = self.client.post(f"/users/teams/members/{self.pending.id}/accept/")
		self.assertEqual(response.status_code, 403)

	def test_deny_member_success(self):
		response = self.client.post(f"/users/teams/members/{self.pending.id}/deny/")
		self.assertEqual(response.status_code, 200)
		self.assertFalse(Member.objects.filter(id=self.pending.id).exists())


class LeaveTeamTests(TeamTestsBase):

	def setUp(self):
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)

	def test_leave_team_as_last_member_deletes_team(self):
		self.client.force_authenticate(user=self.leader)
		response = self.client.post("/users/teams/leave/")
		self.assertEqual(response.status_code, 200)
		self.assertFalse(Team.objects.filter(id=self.team.id).exists())

	def test_leave_team_promotes_new_leader(self):
		other = self.create_user("other")
		Member.objects.create(team=self.team, user=other, is_accepted=True)
		self.client.force_authenticate(user=self.leader)
		self.client.post("/users/teams/leave/")
		remaining = Member.objects.get(team=self.team)
		self.assertTrue(remaining.is_leader)

	def test_leave_team_not_in_a_team(self):
		user = self.create_user("outsider")
		self.client.force_authenticate(user=user)
		response = self.client.post("/users/teams/leave/")
		self.assertEqual(response.status_code, 403)


class KickPlayerTests(TeamTestsBase):

	def setUp(self):
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)
		self.member_user = self.create_user("member")
		self.member = Member.objects.create(
			team=self.team, user=self.member_user, is_accepted=True
		)

	def test_kick_player_as_leader(self):
		self.client.force_authenticate(user=self.leader)
		response = self.client.post(f"/users/teams/members/{self.member.id}/kick/")
		self.assertEqual(response.status_code, 200)
		self.assertFalse(Member.objects.filter(id=self.member.id).exists())

	def test_kick_player_not_leader(self):
		self.client.force_authenticate(user=self.member_user)
		leader_member = Member.objects.get(user=self.leader)
		response = self.client.post(f"/users/teams/members/{leader_member.id}/kick/")
		self.assertEqual(response.status_code, 403)

	def test_kick_self_as_leader_forbidden(self):
		self.client.force_authenticate(user=self.leader)
		leader_member = Member.objects.get(user=self.leader)
		response = self.client.post(f"/users/teams/members/{leader_member.id}/kick/")
		self.assertEqual(response.status_code, 403)

	def test_kick_player_different_team(self):
		other_team = Team.objects.create(name="Other")
		other_leader = self.create_user("otherleader")
		Member.objects.create(team=other_team, user=other_leader, is_leader=True, is_accepted=True)
		self.client.force_authenticate(user=other_leader)
		response = self.client.post(f"/users/teams/members/{self.member.id}/kick/")
		self.assertEqual(response.status_code, 403)

	def test_kick_as_superuser_bypasses_leader_check(self):
		superuser = self.create_user("admin", is_superuser=True)
		self.client.force_authenticate(user=superuser)
		response = self.client.post(f"/users/teams/members/{self.member.id}/kick/")
		self.assertEqual(response.status_code, 200)


class ListOpenTeamsTests(TeamTestsBase):

	def setUp(self):
		self.user = self.create_user("lambda")
		self.client.force_authenticate(user=self.user)

		self.open_team = Team.objects.create(name="Open")
		leader = self.create_user("l1")
		Member.objects.create(team=self.open_team, user=leader, is_leader=True, is_accepted=True)

		self.full_team = Team.objects.create(name="Full")
		for i in range(4):
			u = self.create_user(f"full_member{i}")
			Member.objects.create(team=self.full_team, user=u, is_accepted=True)

	def test_list_open_teams_excludes_full_teams(self):
		response = self.client.get("/users/teams/open/")
		self.assertEqual(response.status_code, 200)
		names = [t["name"] for t in response.data]
		self.assertIn("Open", names)
		self.assertNotIn("Full", names)


class UpdateTeamTests(TeamTestsBase):

	def setUp(self):
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)

	def test_update_team_as_leader(self):
		self.client.force_authenticate(user=self.leader)
		response = self.client.patch(f"/users/teams/{self.team.id}/", {"name": "New Name"})
		self.assertEqual(response.status_code, 200)
		self.team.refresh_from_db()
		self.assertEqual(self.team.name, "New Name")

	def test_update_team_not_found(self):
		self.client.force_authenticate(user=self.leader)
		response = self.client.patch("/users/teams/9999/", {"name": "X"})
		self.assertEqual(response.status_code, 404)

	def test_update_team_not_leader_forbidden(self):
		member_user = self.create_user("member")
		Member.objects.create(team=self.team, user=member_user, is_accepted=True)
		self.client.force_authenticate(user=member_user)
		response = self.client.patch(f"/users/teams/{self.team.id}/", {"name": "X"})
		self.assertEqual(response.status_code, 403)

	def test_update_team_cannot_set_is_valid_as_leader(self):
		self.client.force_authenticate(user=self.leader)
		response = self.client.patch(f"/users/teams/{self.team.id}/", {"is_valid": True})
		self.assertEqual(response.status_code, 403)

	def test_update_team_superuser_can_set_is_valid(self):
		superuser = self.create_user("admin", is_superuser=True)
		self.client.force_authenticate(user=superuser)
		response = self.client.patch(f"/users/teams/{self.team.id}/", {"is_valid": True})
		self.assertEqual(response.status_code, 200)


class ChangeLeaderTests(TeamTestsBase):

	def setUp(self):
		self.superuser = self.create_user("admin", is_superuser=True)
		self.leader = self.create_user("leader")
		self.team = self.create_team_with_leader(self.leader)
		self.new_leader_user = self.create_user("newleader")
		self.new_member = Member.objects.create(
			team=self.team, user=self.new_leader_user, is_accepted=True
		)
		self.client.force_authenticate(user=self.superuser)

	def test_change_leader_success(self):
		response = self.client.post(f"/users/teams/members/{self.new_member.id}/change_leader/")
		self.assertEqual(response.status_code, 200)
		self.new_member.refresh_from_db()
		old_leader_member = Member.objects.get(user=self.leader)
		self.assertTrue(self.new_member.is_leader)
		self.assertFalse(old_leader_member.is_leader)

	def test_change_leader_member_not_found(self):
		response = self.client.post("/users/teams/members/9999/change_leader/")
		self.assertEqual(response.status_code, 403)


class LeaderboardTests(TeamTestsBase):

	def setUp(self):
		self.user = self.create_user("lambda")
		self.pool = Pool.objects.create(name="pool_name")
		self.game = Game.objects.create(code="ABC123", pool=self.pool)

		self.team1 = Team.objects.create(name="Team1", is_valid=True)
		self.team2 = Team.objects.create(name="Team2", is_valid=True)
		self.team3 = Team.objects.create(name="Team3", is_valid=True)
		self.game.teams.add(self.team1, self.team2, self.team3)

	def test_leaderboard_ranking_handles_ties(self):
		self.client.force_authenticate(user=self.user)
		response = self.client.get(f"/users/teams/leaderboard/{self.game.id}/")
		self.assertEqual(response.status_code, 200)
		ranks = [entry["rank"] for entry in response.data["leaderboard"]]
		self.assertEqual(ranks, [1, 1, 3])

	def test_leaderboard_excludes_invalid_teams(self):
		self.team1.is_valid = False
		self.team1.save()
		self.client.force_authenticate(user=self.user)
		response = self.client.get(f"/users/teams/leaderboard/{self.game.id}/")
		names = [entry["name"] for entry in response.data["leaderboard"]]
		self.assertNotIn("Team1", names)

	def test_leaderboard_includes_my_team_rank(self):
		Member.objects.create(team=self.team3, user=self.user, is_accepted=True)
		self.client.force_authenticate(user=self.user)
		response = self.client.get(f"/users/teams/leaderboard/{self.game.id}/")
		self.assertIsNotNone(response.data["team_rank"])
		self.assertEqual(response.data["team_rank"]["name"], "Team3")