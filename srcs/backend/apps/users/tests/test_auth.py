
from django.test import override_settings
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model

User = get_user_model()

VALID_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
]


class AuthTestsBase(APITestCase):

    def create_user(self, username="user", password="pass1234", email_verified=True):
        user = User.objects.create_user(
            username=username,
            password=password,
            email=f"{username}@test.com",
            email_verified=email_verified,
        )
        return user


@override_settings(AUTH_PASSWORD_VALIDATORS=VALID_PASSWORD_VALIDATORS)
class RegisterTests(AuthTestsBase):

    def valid_payload(self, **overrides):
        payload = {
            "username": "newuser",
            "email": "newuser@test.com",
            "password": "StrongPass123",
            "re_password": "StrongPass123",
        }
        payload.update(overrides)
        return payload

    def test_register_success(self):
        response = self.client.post("/register/", self.valid_payload())
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertTrue(User.objects.filter(username="newuser").exists())

    def test_register_sets_auth_cookies(self):
        response = self.client.post("/register/", self.valid_payload())
        self.assertIn("access_token", response.cookies)
        self.assertIn("refresh_token", response.cookies)
        self.assertTrue(response.cookies["access_token"]["httponly"])

    def test_register_updates_last_login(self):
        self.client.post("/register/", self.valid_payload())
        user = User.objects.get(username="newuser")
        self.assertIsNotNone(user.last_login)

    def test_register_username_already_taken(self):
        self.create_user(username="existing")
        response = self.client.post(
            "/register/", self.valid_payload(username="existing")
        )
        self.assertEqual(response.status_code, 403)

    def test_register_passwords_do_not_match(self):
        response = self.client.post(
            "/register/", self.valid_payload(re_password="Different123")
        )
        self.assertEqual(response.status_code, 400)

    def test_register_weak_password_rejected(self):
        response = self.client.post(
            "/register/",
            self.valid_payload(password="short", re_password="short"),
        )
        self.assertEqual(response.status_code, 400)

    def test_register_duplicate_email_rejected(self):
        self.create_user(username="other")
        response = self.client.post(
            "/register/", self.valid_payload(email="other@test.com")
        )
        self.assertEqual(response.status_code, 400)

    def test_register_missing_username(self):
        payload = self.valid_payload()
        del payload["username"]
        response = self.client.post("/register/", payload)
        self.assertEqual(response.status_code, 400)


class LoginTests(AuthTestsBase):

    def setUp(self):
        self.user = self.create_user(username="user1", password="pass1234")

    def test_login_success_with_username(self):
        response = self.client.post(
            "/login/", {"username": "user1", "password": "pass1234"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["id"], self.user.id)

    def test_login_success_with_email(self):
        response = self.client.post(
            "/login/", {"username": "user1@test.com", "password": "pass1234"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["id"], self.user.id)

    def test_login_success_with_email_case_insensitive(self):
        response = self.client.post(
            "/login/", {"username": "USER1@TEST.COM", "password": "pass1234"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertEqual(response.data["id"], self.user.id)

    def test_login_sets_auth_cookies(self):
        response = self.client.post(
            "/login/", {"username": "user1", "password": "pass1234"}
        )
        self.assertIn("access_token", response.cookies)
        self.assertIn("refresh_token", response.cookies)
        self.assertTrue(response.cookies["access_token"]["httponly"])
        self.assertTrue(response.cookies["refresh_token"]["httponly"])

    def test_login_updates_last_login(self):
        self.assertIsNone(self.user.last_login)

        self.client.post(
            "/login/", {"username": "user1", "password": "pass1234"}
        )

        self.user.refresh_from_db()
        self.assertIsNotNone(self.user.last_login)

    def test_login_wrong_password(self):
        response = self.client.post(
            "/login/", {"username": "user1", "password": "wrongpass"}
        )
        self.assertEqual(response.status_code, 401)

    def test_login_empty_password(self):
        response = self.client.post(
            "/login/", {"username": "user1", "password": ""}
        )
        self.assertEqual(response.status_code, 400)

    def test_login_nonexistent_user(self):
        response = self.client.post(
            "/login/", {"username": "ghost", "password": "whatever"}
        )
        self.assertEqual(response.status_code, 401)

    def test_login_nonexistent_email(self):
        response = self.client.post(
            "/login/", {"username": "ghost@test.com", "password": "whatever"}
        )
        self.assertEqual(response.status_code, 401)

    def test_login_missing_username(self):
        response = self.client.post(
            "/login/", {"password": "pass1234"}
        )
        self.assertEqual(response.status_code, 400)

    def test_login_missing_password(self):
        response = self.client.post(
            "/login/", {"username": "user1"}
        )
        self.assertEqual(response.status_code, 400)

    def test_login_empty_identifier(self):
        response = self.client.post(
            "/login/", {"username": "", "password": "pass1234"}
        )
        self.assertEqual(response.status_code, 400)
