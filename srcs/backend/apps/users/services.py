from django.db import transaction

from apps.users.models import Member, Team
from apps.games.models import GameTeam


@transaction.atomic
def remove_member_from_team(member):
    team = member.team
    team_id = member.team_id
    was_leader = member.is_leader
    member.delete()

    check_team_members_and_unregister(team)
    remaining = Member.objects.filter(team_id=team_id, is_accepted=True)

    if not remaining.exists():
        Team.objects.filter(pk=team_id).delete()
        return None

    if was_leader and not remaining.filter(is_leader=True).exists():
        successor = remaining.order_by("id").first()
        successor.is_leader = True
        successor.save(update_fields=["is_leader"])
        return successor

    return None


@transaction.atomic
def remove_user_from_team(user):
    member = Member.objects.filter(user=user).first()
    if member is None:
        return None
    return remove_member_from_team(member)


@transaction.atomic
def delete_user_account(user):
    remove_user_from_team(user)
    user.delete()

@transaction.atomic
def check_team_members_and_unregister(team: Team):
    if team.accepted_members_count() < 3:
        deleted_count, _ = GameTeam.objects.filter(team=team).delete()
        return deleted_count

    return 0