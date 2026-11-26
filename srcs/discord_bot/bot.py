
import os
import discord

from discord.ext import commands, tasks
from sync import sync_guild


intents = discord.Intents.default()
intents.guilds = True
intents.members = True

bot = commands.Bot(
    command_prefix="!",
    intents=intents,
)


@bot.event
async def on_ready():
    print(f"Bot connecté : {bot.user}")

    await bot.tree.sync()

    if not periodic_sync.is_running():
        periodic_sync.start()


@bot.tree.command(
    name="sync",
    description="Synchronise les équipes QPUM avec Discord.",
)
@discord.app_commands.checks.has_permissions(administrator=True)
async def sync_command(interaction: discord.Interaction):
    await interaction.response.defer(ephemeral=True)

    try:
        await sync_guild(interaction.guild)
        await interaction.followup.send(
            "Synchronisation terminée.",
            ephemeral=True,
        )
    except Exception as error:
        print(f"Erreur de synchronisation : {error}")
        await interaction.followup.send(
            "Une erreur est survenue pendant la synchronisation.",
            ephemeral=True,
        )


@sync_command.error
async def sync_command_error(
    interaction: discord.Interaction,
    error: discord.app_commands.AppCommandError,
):
    if isinstance(
        error,
        discord.app_commands.errors.MissingPermissions,
    ):
        message = "Tu dois être administrateur pour utiliser cette commande."
    else:
        message = "Impossible d'exécuter la synchronisation."

    if interaction.response.is_done():
        await interaction.followup.send(message, ephemeral=True)
    else:
        await interaction.response.send_message(message, ephemeral=True)


@tasks.loop(minutes=15)
async def periodic_sync():
    for guild in bot.guilds:
        try:
            await sync_guild(guild)
        except Exception as error:
            print(f"Erreur de synchronisation sur {guild.name}: {error}")


@periodic_sync.before_loop
async def before_periodic_sync():
    await bot.wait_until_ready()


bot.run(os.environ["DISCORD_BOT_TOKEN"])
