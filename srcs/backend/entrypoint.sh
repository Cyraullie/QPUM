#!/bin/sh

set -e

uv run python manage.py migrate --noinput

#uv run python manage.py shell -c "
#from django.contrib.auth import get_user_model
#User = get_user_model()
#User.objects.update(is_online=False, presence=0, presence_game=0)
#"

exec uv run python manage.py runserver