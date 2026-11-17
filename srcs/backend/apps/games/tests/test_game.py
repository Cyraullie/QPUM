import itertools
import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.games.models import Game, GameTeam, Points
from apps.questions.models import Pool
from apps.users.models import Member, Team


User = get_user_model()


class GamesTestsBase(APITestCase):
    _team_counter = itertools.count(1)

    def create_team_with_leader(self, leader):
        team = Team.objects.create(name=f"Team {next(self._team_counter)}")
        Member.objects.create(
            team=team,
            user=leader,
            is_leader=True,
            is_accepted=True,
        )
        return team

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

    def create_pool(self):
        return Pool.objects.create()

    def create_game_team(self, game, team, **kwargs):
        """Crée une inscription avec son objet Points obligatoire."""
        points = Points.objects.create(calcul="M")
        return GameTeam.objects.create(
            game=game,
            team=team,
            points=points,
            **kwargs,
        )

    def create_game(
        self,
        pool=None,
        status="C",
        start_date=None,
        end_date=None,
        max_teams=50,
        room="Room 1",
    ):
        pool = pool or self.create_pool()
        start_date = start_date or timezone.now() + timedelta(hours=1)
        end_date = end_date or start_date + timedelta(hours=2)

        game = Game.objects.create(
            code=str(uuid.uuid4())[:8].upper(),
            status=status,
            start_date=start_date,
            end_date=end_date,
            max_teams=max_teams,
            room=room,
        )
        game.pools.add(pool)
        return game


class ListGamesTests(GamesTestsBase):
    def setUp(self):
        self.pool = self.create_pool()
        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)
        self.game1 = self.create_game(pool=self.pool, room="Room 1")
        self.game2 = self.create_game(pool=self.pool, room="Room 2")

    def test_list_games_as_lambda(self):
        self.client.force_authenticate(user=self.leader)

        response = self.client.get("/games/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_list_games_shows_registered_true(self):
        self.create_game_team(self.game1, self.team)
        self.client.force_authenticate(user=self.leader)

        response = self.client.get("/games/")

        self.assertEqual(response.status_code, 200)
        game1_entry = next(g for g in response.data if g["id"] == self.game1.id)
        game2_entry = next(g for g in response.data if g["id"] == self.game2.id)
        self.assertTrue(game1_entry["registered"])
        self.assertFalse(game2_entry["registered"])

    def test_list_games_nb_teams_count(self):
        self.create_game_team(self.game1, self.team)
        self.client.force_authenticate(user=self.leader)

        response = self.client.get("/games/")

        self.assertEqual(response.status_code, 200)
        game1_entry = next(g for g in response.data if g["id"] == self.game1.id)
        self.assertEqual(game1_entry["nb_teams"], 1)

    def test_list_games_unauthenticated(self):
        response = self.client.get("/games/")
        self.assertEqual(response.status_code, 401)


class CreateGameTests(GamesTestsBase):
    def setUp(self):
        self.superuser = self.create_user("admin", is_superuser=True)
        self.lambda_user = self.create_user("lambda")
        self.pool = self.create_pool()

    def valid_payload(self, **overrides):
        start = timezone.now() + timedelta(days=1)
        end = start + timedelta(hours=2)

        payload = {
            "pools": [self.pool.id],
            "start_date": start.strftime("%H:%M"),
            "end_date": end.strftime("%H:%M"),
            "max_teams": 20,
            "room": "Room A",
        }
        payload.update(overrides)
        return payload

    def test_create_game_success(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post("/games/", self.valid_payload())

        self.assertEqual(response.status_code, 200)
        self.assertTrue(Game.objects.filter(room="Room A").exists())

    def test_create_game_generates_code(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post("/games/", self.valid_payload())

        self.assertEqual(response.status_code, 200)
        game = Game.objects.get(room="Room A")
        self.assertEqual(len(game.code), 8)

    def test_create_game_as_lambda_forbidden(self):
        self.client.force_authenticate(user=self.lambda_user)

        response = self.client.post("/games/", self.valid_payload())

        self.assertEqual(response.status_code, 403)

    def test_create_game_unauthenticated(self):
        response = self.client.post("/games/", self.valid_payload())
        self.assertEqual(response.status_code, 401)

    def test_create_game_end_before_start_rejected(self):
        start = timezone.now() + timedelta(days=1)
        end = start - timedelta(hours=1)
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post(
            "/games/",
            self.valid_payload(
                start_date=start.strftime("%H:%M"),
                end_date=end.strftime("%H:%M"),
            ),
        )

        self.assertEqual(response.status_code, 400)

    def test_create_game_invalid_pool(self):
        self.client.force_authenticate(user=self.superuser)

        response = self.client.post(
            "/games/",
            self.valid_payload(pools=[9999]),
        )

        self.assertEqual(response.status_code, 400)


class JoinGameTests(GamesTestsBase):
    def setUp(self):
        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)

        # Une équipe doit avoir au moins 3 membres.
        for i in range(2):
            user = self.create_user(f"member_{i}")
            Member.objects.create(
                team=self.team,
                user=user,
                is_leader=False,
                is_accepted=True,
            )

        self.pool = self.create_pool()
        self.client.force_authenticate(user=self.leader)

    def test_join_game_success(self):
        game = self.create_game(pool=self.pool, status="C")

        response = self.client.post(f"/games/{game.code}/join/")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertTrue(
            GameTeam.objects.filter(game=game, team=self.team).exists()
        )

    def test_join_game_not_leader(self):
        other_user = self.create_user("member")
        Member.objects.create(
            team=self.team,
            user=other_user,
            is_accepted=True,
        )
        self.client.force_authenticate(user=other_user)
        game = self.create_game(pool=self.pool, status="C")

        response = self.client.post(f"/games/{game.code}/join/")

        self.assertEqual(response.status_code, 403)

    def test_join_game_not_found(self):
        response = self.client.post("/games/UNKNOWN1/join/")
        self.assertEqual(response.status_code, 404)

    def test_join_game_wrong_status(self):
        game = self.create_game(pool=self.pool, status="O")

        response = self.client.post(f"/games/{game.code}/join/")

        self.assertEqual(response.status_code, 403)

    def test_join_game_overlapping_schedule_rejected(self):
        game1 = self.create_game(
            pool=self.pool,
            status="C",
            start_date=timezone.now() + timedelta(hours=1),
            end_date=timezone.now() + timedelta(hours=3),
        )
        self.create_game_team(game1, self.team)

        game2 = self.create_game(
            pool=self.pool,
            status="C",
            start_date=timezone.now() + timedelta(hours=2),
            end_date=timezone.now() + timedelta(hours=4),
        )

        response = self.client.post(f"/games/{game2.code}/join/")

        self.assertEqual(response.status_code, 403)

    def test_join_game_non_overlapping_schedule_allowed(self):
        game1 = self.create_game(
            pool=self.pool,
            status="C",
            start_date=timezone.now() + timedelta(hours=1),
            end_date=timezone.now() + timedelta(hours=2),
        )
        self.create_game_team(game1, self.team)

        game2 = self.create_game(
            pool=self.pool,
            status="C",
            start_date=timezone.now() + timedelta(hours=3),
            end_date=timezone.now() + timedelta(hours=4),
        )

        response = self.client.post(f"/games/{game2.code}/join/")

        self.assertEqual(response.status_code, 200)

    def test_join_game_unauthenticated(self):
        self.client.force_authenticate(user=None)
        game = self.create_game(pool=self.pool, status="C")

        response = self.client.post(f"/games/{game.code}/join/")

        self.assertEqual(response.status_code, 401)


class JoinGameMaxTeamsTests(GamesTestsBase):
    def setUp(self):
        self.pool = self.create_pool()
        self.game = self.create_game(
            pool=self.pool,
            status="C",
            max_teams=1,
        )

        self.filler_leader = self.create_user("filler_leader")
        self.filler_team = self.create_team_with_leader(self.filler_leader)
        self.create_game_team(self.game, self.filler_team)

        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)
        self.client.force_authenticate(user=self.leader)

    def test_join_game_rejected_when_max_teams_reached(self):
        response = self.client.post(f"/games/{self.game.code}/join/")

        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            GameTeam.objects.filter(game=self.game, team=self.team).exists()
        )


class UnregisterGameTests(GamesTestsBase):
    def setUp(self):
        self.leader = self.create_user("leader")
        self.team = self.create_team_with_leader(self.leader)
        self.pool = self.create_pool()
        self.client.force_authenticate(user=self.leader)

    def test_unregister_success(self):
        game = self.create_game(pool=self.pool, status="C")
        self.create_game_team(game, self.team)

        response = self.client.delete(f"/games/{game.code}/unjoin/")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["success"])
        self.assertFalse(
            GameTeam.objects.filter(game=game, team=self.team).exists()
        )

    def test_unregister_not_leader(self):
        other_user = self.create_user("member")
        Member.objects.create(
            team=self.team,
            user=other_user,
            is_accepted=True,
        )
        game = self.create_game(pool=self.pool, status="C")
        self.create_game_team(game, self.team)
        self.client.force_authenticate(user=other_user)

        response = self.client.delete(f"/games/{game.code}/unjoin/")

        self.assertEqual(response.status_code, 403)
        self.assertTrue(
            GameTeam.objects.filter(game=game, team=self.team).exists()
        )

    def test_unregister_game_not_found(self):
        response = self.client.delete("/games/UNKNOWN1/unjoin/")
        self.assertEqual(response.status_code, 404)

    def test_unregister_rejected_when_status_not_created(self):
        for status in ["O", "S", "E"]:
            with self.subTest(status=status):
                game = self.create_game(pool=self.pool, status=status)
                self.create_game_team(game, self.team)

                response = self.client.delete(f"/games/{game.code}/unjoin/")

                self.assertEqual(response.status_code, 403)
                self.assertTrue(
                    GameTeam.objects.filter(
                        game=game,
                        team=self.team,
                    ).exists()
                )

    def test_unregister_unauthenticated(self):
        self.client.force_authenticate(user=None)
        game = self.create_game(pool=self.pool, status="C")

        response = self.client.delete(f"/games/{game.code}/unjoin/")

        self.assertEqual(response.status_code, 401)
