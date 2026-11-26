
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.users.models import Team, Member


class Command(BaseCommand):
    help = "Génère des utilisateurs et des équipes de test."

    def add_arguments(self, parser):
        parser.add_argument(
            "--password",
            default="TestQpum2026!",
            help="Mot de passe des utilisateurs créés.",
        )

    def handle(self, *args, **options):
        User = get_user_model()
        password = options["password"]

        teams_data = {
            "Les Pandas": [
                ("alice_panda", "alice.panda@qpum.test"),
                ("bob_panda", "bob.panda@qpum.test"),
                ("charlie_panda", "charlie.panda@qpum.test"),
            ],
            "Les Renards": [
                ("alice_fox", "alice.fox@qpum.test"),
                ("bob_fox", "bob.fox@qpum.test"),
                ("charlie_fox", "charlie.fox@qpum.test"),
            ],
            "Les Dragons": [
                ("alice_dragon", "alice.dragon@qpum.test"),
                ("bob_dragon", "bob.dragon@qpum.test"),
                ("charlie_dragon", "charlie.dragon@qpum.test"),
            ],
            "Les Loups": [
                ("alice_wolf", "alice.wolf@qpum.test"),
                ("bob_wolf", "bob.wolf@qpum.test"),
                ("charlie_wolf", "charlie.wolf@qpum.test"),
            ],
        }

        created_users = 0
        created_teams = 0
        created_memberships = 0

        for team_name, members_data in teams_data.items():
            team, team_created = Team.objects.get_or_create(
                name=team_name,
                defaults={
                    "is_valid": True,
                    "is_qualified": False,
                },
            )

            if team_created:
                created_teams += 1

            for index, (username, email) in enumerate(members_data):
                user, user_created = User.objects.get_or_create(
                    username=username,
                    defaults={
                        "email": email,
                        "email_verified": True,
                        "is_regie": False,
                        "is_superuser": False,
                        "is_staff": False,
                    },
                )

                if user_created:
                    user.set_password(password)
                    user.save()
                    created_users += 1

                _, membership_created = Member.objects.get_or_create(
                    user=user,
                    team=team,
                    defaults={
                        "is_leader": index == 0,
                        "is_accepted": True,
                    },
                )

                if membership_created:
                    created_memberships += 1

            self.stdout.write(
                self.style.SUCCESS(f"Équipe traitée : {team.name}")
            )

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("Génération terminée !"))
        self.stdout.write(f"Utilisateurs créés : {created_users}")
        self.stdout.write(f"Équipes créées : {created_teams}")
        self.stdout.write(f"Adhésions créées : {created_memberships}")
        self.stdout.write(f"Mot de passe initial : {password}")
