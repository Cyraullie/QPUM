from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from apps.questions.models import Pool

User = get_user_model()


class PoolsTestsBase(APITestCase):

    def create_user(self, username="user", password="pass1234", is_regie=False, is_superuser=False, email_verified=True):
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


class CreatePoolTests(PoolsTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")

    def test_create_pool_success(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.post("/pools/", {})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Pool.objects.count(), 1)

    def test_create_pool_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.post("/pools/", {})
        self.assertEqual(response.status_code, 403)

    def test_create_pool_unauthenticated(self):
        response = self.client.post("/pools/", {})
        self.assertEqual(response.status_code, 401)


class DeletePoolTests(PoolsTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.pool = Pool.objects.create()

    def test_delete_pool_success(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.delete(f"/pools/{self.pool.id}/delete/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Pool.objects.filter(id=self.pool.id).exists())

    def test_delete_pool_not_found(self):
        self.client.force_authenticate(user=self.superuser)
        response = self.client.delete("/pools/9999/delete/")
        self.assertEqual(response.status_code, 404)

    def test_delete_pool_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.delete(f"/pools/{self.pool.id}/delete/")
        self.assertEqual(response.status_code, 403)

    def test_delete_pool_unauthenticated(self):
        response = self.client.delete(f"/pools/{self.pool.id}/delete/")
        self.assertEqual(response.status_code, 401)

