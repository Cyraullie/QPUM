from django.test import override_settings
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from apps.users.models import Team, Member

User = get_user_model()


class UserTestsBase(APITestCase):
    """Helpers communs. À terme, à factoriser dans tests/base.py et
    partager avec test_teams.py plutôt que de dupliquer."""

    def create_user(self, username="user", is_superuser=False, is_regie=False, email_verified=True, password="pass1234"):
        user = User.objects.create_user(
            username=username,
            password=password,
            email=f"{username}@test.com",
            email_verified=email_verified,
        )
        user.is_superuser = is_superuser
        user.is_regie = is_regie
        user.save()
        return user

    def create_team_with_leader(self, leader, name="Team A"):
        team = Team.objects.create(name=name)
        Member.objects.create(team=team, user=leader, is_leader=True, is_accepted=True)
        return team


class ListUsersTests(UserTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.regie_user = self.create_user("regie", is_regie=True)
        self.lambda_user = self.create_user("lambda")
        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)

    def _entry_for(self, response, username):
        return next(u for u in response.data if u["username"] == username)

    def test_list_users_as_superuser(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 4)

    def test_list_users_as_regie(self):
        self.client.force_authenticate(user=self.regie_user)
        response = self.client.get("/users/")
        self.assertEqual(response.status_code, 200)

    def test_list_users_includes_team_info_for_leader(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        leader_entry = self._entry_for(response, "leader")

        self.assertTrue(leader_entry["is_leader"])
        self.assertIsNotNone(leader_entry["team"])
        self.assertEqual(leader_entry["team"]["name"], "Team A")
        self.assertEqual(len(leader_entry["team"]["members"]), 1)

        member_entry = leader_entry["team"]["members"][0]
        self.assertEqual(member_entry["username"], "leader")
        self.assertTrue(member_entry["is_leader"])
        self.assertFalse(member_entry["is_pending"])

    def test_list_users_includes_pending_members_in_team(self):
        applicant = self.create_user("applicant")
        Member.objects.create(team=self.team, user=applicant, is_accepted=False)

        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        leader_entry = self._entry_for(response, "leader")

        usernames = [m["username"] for m in leader_entry["team"]["members"]]
        self.assertIn("applicant", usernames)

        pending_entry = next(
            m for m in leader_entry["team"]["members"] if m["username"] == "applicant"
        )
        self.assertTrue(pending_entry["is_pending"])
        self.assertFalse(pending_entry["is_leader"])

    def test_list_users_none_team_for_user_without_team(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        lambda_entry = self._entry_for(response, "lambda")
        self.assertFalse(lambda_entry["is_leader"])
        self.assertIsNone(lambda_entry["team"])

    def test_list_users_superuser_entry_has_no_team(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        admin_entry = self._entry_for(response, "admin")
        self.assertIsNone(admin_entry["team"])

    def test_list_users_includes_is_regie_flag(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/users/")
        regie_entry = self._entry_for(response, "regie")
        self.assertTrue(regie_entry["is_regie"])

    def test_list_users_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.get("/users/")
        self.assertEqual(response.status_code, 403)

    def test_list_users_unauthenticated(self):
        response = self.client.get("/users/")
        self.assertEqual(response.status_code, 401)

class SuperUserToggleTests(UserTestsBase):

    def setUp(self):
        self.admin = self.create_user("admin", is_superuser=True)
        self.second_admin = self.create_user("admin2", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.client.force_authenticate(user=self.admin)

    def test_promote_user_to_superuser(self):
        response = self.client.post(f"/users/{self.lambda_user.id}/")
        self.assertEqual(response.status_code, 200)
        self.lambda_user.refresh_from_db()
        self.assertTrue(self.lambda_user.is_superuser)

    def test_demote_superuser_when_multiple_admins_exist(self):
        response = self.client.post(f"/users/{self.second_admin.id}/")
        self.assertEqual(response.status_code, 200)
        self.second_admin.refresh_from_db()
        self.assertFalse(self.second_admin.is_superuser)

    def test_cannot_demote_last_remaining_admin(self):
        self.second_admin.is_superuser = False
        self.second_admin.save()
        response = self.client.post(f"/users/{self.admin.id}/")
        self.assertEqual(response.status_code, 403)
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.is_superuser)

    def test_super_user_not_found(self):
        response = self.client.post("/users/9999/")
        self.assertEqual(response.status_code, 404)

    def test_super_user_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.post(f"/users/{self.second_admin.id}/")
        self.assertEqual(response.status_code, 403)


class DeleteUserTests(UserTestsBase):

    def setUp(self):
        self.admin = self.create_user("admin", is_superuser=True)
        self.second_admin = self.create_user("admin2", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.client.force_authenticate(user=self.admin)

    def test_delete_normal_user(self):
        response = self.client.delete(f"/users/{self.lambda_user.id}/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(id=self.lambda_user.id).exists())

    def test_delete_admin_when_others_remain(self):
        response = self.client.delete(f"/users/{self.second_admin.id}/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(id=self.second_admin.id).exists())

    def test_cannot_delete_last_remaining_admin(self):
        self.second_admin.delete()
        response = self.client.delete(f"/users/{self.admin.id}/delete/")
        self.assertEqual(response.status_code, 403)
        self.assertTrue(User.objects.filter(id=self.admin.id).exists())

    def test_delete_user_not_found(self):
        response = self.client.delete("/users/9999/delete/")
        self.assertEqual(response.status_code, 404)

    def test_delete_user_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.delete(f"/users/{self.second_admin.id}/delete/")
        self.assertEqual(response.status_code, 403)


class DeleteMeTests(UserTestsBase):

    def setUp(self):
        self.admin = self.create_user("admin", is_superuser=True)
        self.second_admin = self.create_user("admin2", is_superuser=True)
        self.lambda_user = self.create_user("lambda")

    def test_delete_me_as_lambda(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.delete("/users/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(id=self.lambda_user.id).exists())

    def test_delete_me_as_admin_when_others_remain(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.delete("/users/delete/")
        self.assertEqual(response.status_code, 200)

    def test_cannot_delete_me_as_last_admin(self):
        self.second_admin.delete()
        self.client.force_authenticate(user=self.admin)
        response = self.client.delete("/users/delete/")
        self.assertEqual(response.status_code, 403)
        self.assertTrue(User.objects.filter(id=self.admin.id).exists())

    def test_delete_me_unauthenticated(self):
        response = self.client.delete("/users/delete/")
        self.assertEqual(response.status_code, 401)


class UpdateMeTests(UserTestsBase):

    def setUp(self):
        self.user = self.create_user("user1")
        self.other_user = self.create_user("user2")
        self.client.force_authenticate(user=self.user)

    def test_update_username_success(self):
        response = self.client.patch("/users/update/", {"username": "newname"})
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.username, "newname")

    def test_update_email_success(self):
        response = self.client.patch("/users/update/", {"email": "new@test.com"})
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "new@test.com")

    def test_update_missing_fields(self):
        response = self.client.patch("/users/update/", {})
        self.assertEqual(response.status_code, 400)

    def test_update_duplicate_email_rejected(self):
        response = self.client.patch("/users/update/", {"email": "user2@test.com"})
        self.assertEqual(response.status_code, 400)

    def test_update_duplicate_username_rejected(self):
        response = self.client.patch("/users/update/", {"username": "user2"})
        self.assertEqual(response.status_code, 400)

    def test_update_password_field_ignored(self):
        """Le serializer pop() explicitement 'password' dans update(),
        donc envoyer un password ici ne doit rien changer."""
        old_password_hash = self.user.password
        response = self.client.patch(
            "/users/update/", {"username": "newname2", "password": "shouldnotapply"}
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.password, old_password_hash)

    def test_update_me_unauthenticated(self):
        self.client.force_authenticate(user=None)
        response = self.client.patch("/users/update/", {"username": "x"})
        self.assertEqual(response.status_code, 401)


@override_settings(
    AUTH_PASSWORD_VALIDATORS=[
        {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
        {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
    ]
)
class ChangePasswordTests(UserTestsBase):

    def setUp(self):
        self.user = self.create_user("user1", password="OldPass123")
        self.client.force_authenticate(user=self.user)

    def test_change_password_success(self):
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password": "NewSecurePass456",
            "new_password2": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("NewSecurePass456"))

    def test_missing_old_password(self):
        response = self.client.patch("/users/password/", {
            "new_password": "NewSecurePass456",
            "new_password2": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 400)

    def test_wrong_old_password(self):
        response = self.client.patch("/users/password/", {
            "old_password": "WrongPass",
            "new_password": "NewSecurePass456",
            "new_password2": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 400)

    def test_missing_new_password(self):
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password2": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 400)

    def test_missing_new_password2(self):
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 400)

    def test_new_passwords_mismatch(self):
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password": "NewSecurePass456",
            "new_password2": "Different789",
        })
        self.assertEqual(response.status_code, 400)

    def test_weak_password_rejected(self):
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password": "short",
            "new_password2": "short",
        })
        self.assertEqual(response.status_code, 400)

    def test_change_password_unauthenticated(self):
        self.client.force_authenticate(user=None)
        response = self.client.patch("/users/password/", {
            "old_password": "OldPass123",
            "new_password": "NewSecurePass456",
            "new_password2": "NewSecurePass456",
        })
        self.assertEqual(response.status_code, 401)