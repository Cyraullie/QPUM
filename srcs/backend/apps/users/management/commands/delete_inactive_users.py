from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.users.models import Member, Team, User


class Command(BaseCommand):
    help = (
        "Supprime les comptes sans connexion depuis N mois "
        "(les admins et la régie ne sont jamais supprimés)."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--months",
            type=int,
            default=24,
            help="Inactivité (en mois) à partir de laquelle un compte est supprimé.",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Affiche les comptes concernés sans rien supprimer.",
        )

    def handle(self, *args, **options):
        months = options["months"]
        if months < 1:
            raise CommandError("--months doit être supérieur ou égal à 1.")

        cutoff = timezone.now() - timedelta(days=round(months * 30.44))

        # Un compte jamais connecté (last_login vide) est jugé sur sa date d'inscription.
        inactive = User.objects.filter(
            is_superuser=False, is_staff=False, is_regie=False
        ).filter(
            Q(last_login__lt=cutoff)
            | Q(last_login__isnull=True, date_joined__lt=cutoff)
        )

        user_ids = list(inactive.values_list("id", flat=True))
        self.stdout.write(
            f"{len(user_ids)} compte(s) inactif(s) depuis plus de {months} mois "
            f"(avant le {cutoff:%d/%m/%Y})."
        )

        if options["dry_run"]:
            # On n'affiche que les ids : pas de données personnelles dans les logs.
            self.stdout.write(f"Ids concernés : {user_ids}")
            self.stdout.write("Dry-run : aucune suppression effectuée.")
            return

        touched_teams = set()
        deleted = 0
        for user in User.objects.filter(id__in=user_ids):
            self._delete_user(user, touched_teams)
            deleted += 1

        removed_teams = self._remove_empty_teams(touched_teams)
        self.stdout.write(
            self.style.SUCCESS(
                f"{deleted} compte(s) supprimé(s), {removed_teams} équipe(s) vide(s) supprimée(s)."
            )
        )

    @transaction.atomic
    def _delete_user(self, user, touched_teams):
        member = Member.objects.filter(user=user).first()
        if member:
            touched_teams.add(member.team_id)
            # Si on supprime le chef, un autre membre accepté prend le relais.
            if member.is_leader:
                successor = (
                    Member.objects.filter(team_id=member.team_id, is_accepted=True)
                    .exclude(pk=member.pk)
                    .order_by("id")
                    .first()
                )
                if successor:
                    successor.is_leader = True
                    successor.save(update_fields=["is_leader"])
        # Supprime aussi le Member et l'EmailVerification liés (CASCADE).
        user.delete()

    def _remove_empty_teams(self, team_ids):
        removed = 0
        for team in Team.objects.filter(pk__in=team_ids):
            if not Member.objects.filter(team=team, is_accepted=True).exists():
                team.delete()
                removed += 1
        return removed