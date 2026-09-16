#!/bin/sh

set -e

uv run python manage.py migrate --noinput

exec uv run daphne config.asgi:application