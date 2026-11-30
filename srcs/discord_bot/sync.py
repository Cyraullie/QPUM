
import os
import aiohttp
import discord


API_URL = os.getenv(
	"QPUM_API_URL",
	"http://backend:8000",
).rstrip("/")

API_TOKEN = os.environ["DISCORD_SYNC_TOKEN"]
ADMIN_ROLE_ID = os.getenv("DISCORD_ADMIN_ROLE_ID")


def headers():
	return {
		"X-Discord-Sync-Token": API_TOKEN,
	}


async def get_sync_data():
	async with aiohttp.ClientSession() as session:
		async with session.get(
			f"{API_URL}/internal/discord/sync/",
			headers=headers(),
		) as response:
			response.raise_for_status()
			return await response.json()


async def save_sync_data(team_id, role, category, channel):
	payload = {
		"team_id": team_id,
		"role_id": str(role.id),
		"category_id": str(category.id),
		"channel_id": str(channel.id),
	}

	async with aiohttp.ClientSession() as session:
		async with session.post(
			f"{API_URL}/internal/discord/save/",
			json=payload,
			headers=headers(),
		) as response:
			response.raise_for_status()


async def find_role(guild, role_id):
	if not role_id:
		return None

	return guild.get_role(int(role_id))


async def find_category(guild, category_id):
	if not category_id:
		return None

	return guild.get_channel(int(category_id))


async def find_channel(guild, channel_id):
	if not channel_id:
		return None

	return guild.get_channel(int(channel_id))


async def create_team_resources(guild, team):
	role = await find_role(guild, team["role_id"])

	if role is None:
		role = await guild.create_role(
			name=team["name"],
			reason="Synchronisation QPUM",
		)
	elif role.name != team["name"]:
		await role.edit(name=team["name"])

	everyone = guild.default_role

	overwrites = {
		everyone: discord.PermissionOverwrite(
			view_channel=False,
		),
		role: discord.PermissionOverwrite(
			view_channel=True,
			send_messages=True,
			read_message_history=True,
		),
	}

	if ADMIN_ROLE_ID:
		admin_role = guild.get_role(int(ADMIN_ROLE_ID))
		if admin_role:
			overwrites[admin_role] = discord.PermissionOverwrite(
				view_channel=True,
				send_messages=True,
				read_message_history=True,
			)

	category = await find_category(
		guild,
		team["category_id"],
	)

	if category is None:
		category = await guild.create_category(
			team["name"],
			overwrites=overwrites,
			reason="Synchronisation QPUM",
		)
	else:
		await category.edit(
			name=team["name"],
			overwrites=overwrites,
		)

	channel = await find_channel(
		guild,
		team["channel_id"],
	)

	if channel is None:
		channel = await guild.create_text_channel(
			"général",
			category=category,
			reason="Synchronisation QPUM",
		)
	else:
		await channel.edit(
			name="général",
			category=category,
		)

	return role, category, channel


async def synchronize_members(guild, role, usernames):
	expected_usernames = {
		username.casefold()
		for username in usernames
	}

	members = [
		member async for member in guild.fetch_members(limit=None)
	]

	for member in members:
		# On ne touche pas aux bots.
		if member.bot:
			continue

		matches = (
			member.name.casefold() in expected_usernames
		)

		has_role = role in member.roles

		if matches and not has_role:
			await member.add_roles(
				role,
				reason="Membre accepté sur QPUM",
			)

		elif not matches and has_role:
			await member.remove_roles(
				role,
				reason="Membre absent de l'équipe QPUM",
			)


async def sync_guild(guild):
	data = await get_sync_data()

	for team in data["teams"]:
		role, category, channel = await create_team_resources(
			guild,
			team,
		)

		await synchronize_members(
			guild,
			role,
			team["members"],
		)

		await save_sync_data(
			team["id"],
			role,
			category,
			channel,
		)

		for team in data["deleted_teams"]:
			await delete_team_resources(guild, team)
			print(f"Ressources supprimées : {team['team_name']}")
		print(f"Équipe synchronisée : {team['name']}")

async def delete_team_resources(guild, team):
	role = await find_role(guild, team["role_id"])
	category = await find_category(guild, team["category_id"])

	if category is not None:
		await category.delete(
			reason="Équipe QPUM supprimée ou invalidée",
		)

	if role is not None:
		await role.delete(
			reason="Équipe QPUM supprimée ou invalidée",
		)

	async with aiohttp.ClientSession() as session:
		async with session.post(
			f"{API_URL}/internal/discord/delete/",
			json={"team_id": team["external_team_id"]},
			headers=headers(),
		) as response:
			response.raise_for_status()