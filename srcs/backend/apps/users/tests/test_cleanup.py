from datetime import timedelta
from io import StringIO

from rest_framework.test import APITestCase
from django.core.management import call_command
from django.utils import timezone

from apps.users.models import Member, Team, User


class DeleteInactiveUsersTests(APITestCase):
    def setUp(self):
        self.old = timezone.now() - timedelta(days=800)  # ~26 mois
        self.recent = timezone.now() - timedelta(days=30)
    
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

    def set_login(self, user, last_login, date_joined=None):
        fields = {"last_login": last_login}
        if date_joined is not None:
            fields["date_joined"] = date_joined
        User.objects.filter(pk=user.pk).update(**fields)

    def run_command(self, *args):
        out = StringIO()
        call_command("delete_inactive_users", *args, stdout=out)
        return out.getvalue()

    def test_deletes_inactive_user(self):
        user = self.create_user("old")
        self.set_login(user, self.old)
        self.run_command()
        self.assertFalse(User.objects.filter(pk=user.pk).exists())

    def test_keeps_recently_active_user(self):
        user = self.create_user("recent")
        self.set_login(user, self.recent)
        self.run_command()
        self.assertTrue(User.objects.filter(pk=user.pk).exists())

    def test_never_logged_in_judged_on_date_joined(self):
        old_signup = self.create_user("old_signup")
        new_signup = self.create_user("new_signup")
        self.set_login(old_signup, None, date_joined=self.old)
        self.set_login(new_signup, None, date_joined=self.recent)
        self.run_command()
        self.assertFalse(User.objects.filter(pk=old_signup.pk).exists())
        self.assertTrue(User.objects.filter(pk=new_signup.pk).exists())

    def test_never_deletes_admins_or_regie(self):
        admin = self.create_user("admin", is_superuser=True)
        regie = self.create_user("regie", is_regie=True)
        self.set_login(admin, self.old)
        self.set_login(regie, self.old)
        self.run_command()
        self.assertTrue(User.objects.filter(pk=admin.pk).exists())
        self.assertTrue(User.objects.filter(pk=regie.pk).exists())

    def test_dry_run_deletes_nothing(self):
        user = self.create_user("old")
        self.set_login(user, self.old)
        output = self.run_command("--dry-run")
        self.assertTrue(User.objects.filter(pk=user.pk).exists())
        self.assertIn("Dry-run", output)

    def test_leader_replaced_by_other_member(self):
        leader = self.create_user("leader")
        team = self.create_team_with_leader(leader)
        other = self.create_user("other")
        Member.objects.create(team=team, user=other, is_accepted=True)
        self.set_login(leader, self.old)
        self.set_login(other, self.recent)

        self.run_command()

        self.assertTrue(Team.objects.filter(pk=team.pk).exists())
        self.assertTrue(Member.objects.get(user=other).is_leader)

    def test_empty_team_is_deleted(self):
        leader = self.create_user("leader")
        team = self.create_team_with_leader(leader)
        self.set_login(leader, self.old)
        self.run_command()
        self.assertFalse(Team.objects.filter(pk=team.pk).exists())