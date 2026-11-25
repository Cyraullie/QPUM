
import hmac
import json
import os

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from apps.users.models import Team, DiscordTeamSync


def is_bot_authorized(request):
    expected_token = os.getenv("DISCORD_SYNC_TOKEN")
    received_token = request.headers.get("X-Discord-Sync-Token", "")

    return bool(
        expected_token
        and received_token
        and hmac.compare_digest(expected_token, received_token)
    )


@csrf_exempt
@require_GET
def discord_sync_data(request):
    if not is_bot_authorized(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    teams = []

    for team in Team.objects.filter(is_valid=True).prefetch_related(
        "memberships__user"
    ):
        members = [
            membership.user.username
            for membership in team.memberships.filter(is_accepted=True)
        ]

        sync = DiscordTeamSync.objects.filter(team=team).first()

        teams.append({
            "id": team.id,
            "name": team.name,
            "members": members,
            "role_id": sync.role_id if sync else "",
            "category_id": sync.category_id if sync else "",
            "channel_id": sync.channel_id if sync else "",
        })

    deleted_teams = list(
        DiscordTeamSync.objects.filter(team__isnull=True).values(
            "external_team_id",
            "team_name",
            "role_id",
            "category_id",
            "channel_id",
        )
    )

    return JsonResponse({
        "teams": teams,
        "deleted_teams": deleted_teams,
    })


@csrf_exempt
@require_POST
def discord_save_sync(request):
    if not is_bot_authorized(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    try:
        data = json.loads(request.body)
        team_id = int(data["team_id"])

        team = Team.objects.get(id=team_id)

        sync, _ = DiscordTeamSync.objects.update_or_create(
            team=team,
            defaults={
                "external_team_id": team.id,
                "team_name": team.name,
                "role_id": data["role_id"],
                "category_id": data["category_id"],
                "channel_id": data["channel_id"],
            },
        )

        return JsonResponse({"success": True})

    except (KeyError, ValueError, json.JSONDecodeError):
        return JsonResponse({"error": "Invalid data"}, status=400)
    except Team.DoesNotExist:
        return JsonResponse({"error": "Team not found"}, status=404)

@csrf_exempt
@require_POST
def discord_delete_sync(request):
    if not is_bot_authorized(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    try:
        data = json.loads(request.body)
        team_id = int(data["team_id"])
    except (KeyError, ValueError, json.JSONDecodeError):
        return JsonResponse({"error": "Invalid data"}, status=400)

    DiscordTeamSync.objects.filter(
        external_team_id=team_id
    ).delete()

    return JsonResponse({"success": True})