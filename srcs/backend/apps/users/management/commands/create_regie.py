import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
	help = "Create a regie user"

	def add_arguments(self, parser):
		parser.add_argument("--username", required=True)
		parser.add_argument("--email", required=True)
		parser.add_argument("--password", required=True)

	def handle(self, *args, **options):
		User = get_user_model()

		username = options["username"]
		email = options["email"]
		password = options["password"]

		if User.objects.filter(username=username).exists():
			raise CommandError(
				f"User '{username}' already exists."
			)

		if User.objects.filter(email=email).exists():
			raise CommandError(
				f"Email '{email}' is already used."
			)

		user = User.objects.create_user(
			username=username,
			email=email,
			password=password,
		)
		user.email_verified = True
		user.is_regie = True
		user.save(update_fields=["is_regie", "email_verified"])

		self.stdout.write(
			self.style.SUCCESS(
				f"Regie user '{username}' created successfully."
			)
		)
