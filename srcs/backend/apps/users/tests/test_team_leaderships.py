from apps.users.models import Member, Team, User
from apps.users.services import delete_user_account, remove_member_from_team
from rest_framework.test import APITestCase
class TeamLeadershipTests(APITestCase):

    def create_user(self, username="user", is_superuser=False, is_regie=False, email_verified=True):
        user = User.objects.create_user(
            username=username, password="pass1234", email=f"{username}@test.com"
        )
        user.is_superuser = is_superuser
        user.is_regie = is_regie
        if hasattr(user, "email_verified"):
            user.email_verified = email_verified
        user.save()
        return user

    def create_team_with_leader(self, leader, name="Team A"):
        team = Team.objects.create(name=name)
        Member.objects.create(team=team, user=leader, is_leader=True, is_accepted=True)
        return team


    def setUp(self):
        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)
        self.second = self.create_user("second")
        self.third = self.create_user("third")
        self.m_second = Member.objects.create(
            team=self.team, user=self.second, is_accepted=True
        )
        self.m_third = Member.objects.create(
            team=self.team, user=self.third, is_accepted=True
        )

    def test_leader_leaves_oldest_accepted_member_becomes_leader(self):
        self.client.force_authenticate(user=self.leader)
        response = self.client.post("/teams/leave/")
        self.assertEqual(response.status_code, 200)
        self.m_second.refresh_from_db()
        self.m_third.refresh_from_db()
        self.assertTrue(self.m_second.is_leader)
        self.assertFalse(self.m_third.is_leader)

    def test_pending_member_is_never_promoted(self):
        # Le chef part, il ne reste qu'un membre accepté et un membre en attente.
        self.m_second.delete()
        pending = self.create_user("pending")
        m_pending = Member.objects.create(team=self.team, user=pending, is_accepted=False)
        remove_member_from_team(Member.objects.get(user=self.leader))
        m_pending.refresh_from_db()
        self.m_third.refresh_from_db()
        self.assertFalse(m_pending.is_leader)
        self.assertTrue(self.m_third.is_leader)

    def test_non_leader_leaves_leader_unchanged(self):
        self.client.force_authenticate(user=self.second)
        self.client.post("/teams/leave/")
        self.assertTrue(Member.objects.get(user=self.leader).is_leader)

    def test_last_member_leaving_deletes_team(self):
        self.m_second.delete()
        self.m_third.delete()
        self.client.force_authenticate(user=self.leader)
        self.client.post("/teams/leave/")
        self.assertFalse(Team.objects.filter(pk=self.team.pk).exists())

    def test_team_deleted_when_only_pending_members_remain(self):
        self.m_second.delete()
        self.m_third.delete()
        pending = self.create_user("pending")
        Member.objects.create(team=self.team, user=pending, is_accepted=False)
        remove_member_from_team(Member.objects.get(user=self.leader))
        self.assertFalse(Team.objects.filter(pk=self.team.pk).exists())

    def test_delete_me_transfers_leadership(self):
        self.client.force_authenticate(user=self.leader)
        response = self.client.delete("/users/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(pk=self.leader.pk).exists())
        self.assertTrue(Member.objects.get(user=self.second).is_leader)

    def test_delete_user_account_helper(self):
        delete_user_account(self.leader)
        self.assertTrue(Member.objects.get(user=self.second).is_leader)

    def test_superuser_kicks_leader_transfers_leadership(self):
        admin = self.create_user("admin", is_superuser=True)
        leader_member = Member.objects.get(user=self.leader)
        self.client.force_authenticate(user=admin)
        response = self.client.post(f"/teams/members/{leader_member.id}/kick/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(Member.objects.get(user=self.second).is_leader)