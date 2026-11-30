
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model

from apps.questions.models import Pool, Question, Answer
from apps.games.models import Game

User = get_user_model()


class QuestionsTestsBase(APITestCase):

    def create_user(
        self,
        username="user",
        password="pass1234",
        is_regie=False,
        is_superuser=False,
        email_verified=True,
    ):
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

    def create_game(self, code="ABCD1234", pools=None):
        game = Game.objects.create(code=code)
        if pools:
            game.pools.set(pools)
        return game

    def create_question(self, question, answer, pool):
        question_obj = Question.objects.create(
            question=question,
            type="open",
            pool=pool,
        )
        Answer.objects.create(
            question=question_obj,
            answer=answer,
        )
        return question_obj


class ListCreateQuestionTests(QuestionsTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.pool = Pool.objects.create()

    def test_list_questions_as_superuser(self):
        self.create_question("Q1?", "A1", self.pool)

        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/questions/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(len(response.data[0]["questions"]), 1)

    def test_list_questions_includes_games_for_pool(self):
        game = self.create_game(pools=[self.pool])

        self.client.force_authenticate(user=self.superuser)
        response = self.client.get("/questions/")

        pool_entry = next(
            p for p in response.data if p["id"] == self.pool.id
        )

        self.assertEqual(len(pool_entry["games"]), 1)
        self.assertEqual(pool_entry["games"][0]["id"], game.id)

    def test_list_questions_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)
        response = self.client.get("/questions/")

        self.assertEqual(response.status_code, 403)

    def test_list_questions_unauthenticated(self):
        response = self.client.get("/questions/")

        self.assertEqual(response.status_code, 401)

    def test_create_question_success(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post(
            "/questions/",
            {
                "question": "What is Django?",
                "type": "open",
                "pool": self.pool.id,
                "answers": [
                    {"answer": "A web framework"},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Question.objects.filter(
                question="What is Django?"
            ).exists()
        )

        question = Question.objects.get(
            question="What is Django?"
        )

        self.assertEqual(question.answers.count(), 1)
        self.assertEqual(
            question.answers.first().answer,
            "A web framework",
        )

    def test_create_question_missing_pool(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post(
            "/questions/",
            {
                "question": "What is Django?",
                "type": "open",
                "answers": [
                    {"answer": "A web framework"},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_create_question_invalid_pool(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post(
            "/questions/",
            {
                "question": "What is Django?",
                "type": "open",
                "pool": 9999,
                "answers": [
                    {"answer": "A web framework"},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_create_question_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)

        response = self.client.post(
            "/questions/",
            {
                "question": "What is Django?",
                "type": "open",
                "pool": self.pool.id,
                "answers": [
                    {"answer": "A web framework"},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 403)

    def test_create_question_unauthenticated(self):
        response = self.client.post(
            "/questions/",
            {
                "question": "What is Django?",
                "type": "open",
                "pool": self.pool.id,
                "answers": [
                    {"answer": "A web framework"},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 401)


class UpdateQuestionTests(QuestionsTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.pool = Pool.objects.create()

        self.question = self.create_question(
            "Old question?",
            "Old answer",
            self.pool,
        )

    def test_update_question_success(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.patch(
            f"/questions/{self.question.id}/update/",
            {"question": "New question?"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

        self.question.refresh_from_db()
        self.assertEqual(self.question.question, "New question?")

    def test_update_question_missing_fields(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.patch(
            f"/questions/{self.question.id}/update/",
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_update_question_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)

        response = self.client.patch(
            f"/questions/{self.question.id}/update/",
            {"question": "New question?"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)

    def test_update_question_unauthenticated(self):
        response = self.client.patch(
            f"/questions/{self.question.id}/update/",
            {"question": "New question?"},
            format="json",
        )

        self.assertEqual(response.status_code, 401)

    def test_update_question_not_found(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.patch(
            "/questions/9999/update/",
            {"question": "X"},
            format="json",
        )

        self.assertEqual(response.status_code, 404)


class DeleteQuestionTests(QuestionsTestsBase):

    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.pool = Pool.objects.create()

        self.question = self.create_question(
            "Q?",
            "A",
            self.pool,
        )

    def test_delete_question_success(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.delete(
            f"/questions/{self.question.id}/delete/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(
            Question.objects.filter(id=self.question.id).exists()
        )

    def test_delete_question_not_found(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.delete("/questions/9999/delete/")

        self.assertEqual(response.status_code, 404)

    def test_delete_question_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)

        response = self.client.delete(
            f"/questions/{self.question.id}/delete/"
        )

        self.assertEqual(response.status_code, 403)

    def test_delete_question_unauthenticated(self):
        response = self.client.delete(
            f"/questions/{self.question.id}/delete/"
        )

        self.assertEqual(response.status_code, 401)
