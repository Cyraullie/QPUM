# Backend

This backend is built with **Django** and uses **uv** for dependency and environment management.

## Requirements

Before getting started, make sure you have:

- Python 3.12
- [uv](https://docs.astral.sh/uv/) installed

You can verify your Python version with:

```bash
python --version
```

Install `uv` if needed:

### Linux / macOS

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### Windows (PowerShell)

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

---

## Setup

### 1. Install dependencies

```bash
uv sync
```

This command will:

- Create a virtual environment (`.venv`) if it doesn't exist.
- Install all dependencies defined in `pyproject.toml` and `uv.lock`.

---

### 2. Configure environment variables

Create the required environment file before starting the application.

For example:

```bash
cp ../.env.example ../.env
```

Then update the values according to your local environment.

---

### 3. Apply database migrations

```bash
uv run python manage.py migrate
```

---

### 4. Create a superuser (optional)

```bash
uv run python manage.py createsuperuser
```

---

### 5. Start the development server

```bash
uv run python manage.py runserver
```

The backend will be available at:

```
http://127.0.0.1:8000/
```

---

## Installing a new dependency

```bash
uv add <package>
```

Example:

```bash
uv add djangorestframework
```

For development-only dependencies:

```bash
uv add --dev <package>
```

Example:

```bash
uv add --dev ruff
```

---

## Updating dependencies

To synchronize the environment with the lock file:

```bash
uv sync
```

To upgrade dependencies:

```bash
uv lock --upgrade
uv sync
```

---

## Test

To run all the test do:
uv run manage.py test

And to run only a specific file test do:
uv run manage.py test {path.to.the.test.file}

---

## Updating database schema

To synchronize the database schema use :

```bash
uv run python manage.py graph_models -a -o schema.png
```

## Project structure

```
backend/
├── apps
│   ├── games
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── __init__.py
│   │   ├── migrations
│   │   ├── models.py
│   │   ├── tests.py
│   │   ├── urls.py
│   │   ├── views
│   │   └── views.py
│   ├── __init__.py
│   ├── questions
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── __init__.py
│   │   ├── migrations
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── tests.py
│   │   ├── urls.py
│   │   └── views
│   │       ├── __init__.py
│   │       ├── pool_views.py
│   │       └── question_views.py
│   └── users
│       ├── admin.py
│       ├── apps.py
│       ├── auth
│       │   ├── authentication.py
│       │   └── __init__.py
│       ├── authentication.py
│       ├── __init__.py
│       ├── migrations
│       ├── models.py
│       ├── serializers.py
│       ├── tests.py
│       ├── urls.py
│       └── views
│           ├── auth_views.py
│           ├── autorization_views.py
│           ├── __init__.py
│           ├── team_views.py
│           └── user_views.py
├── config					# Django project configuration
│   ├── asgi.py
│   ├── auth.py
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── Dockerfile
├── entrypoint.sh
├── manage.py
├── pyproject.toml   # Project metadata and dependencies
├── uv.lock          # Locked dependency versions
├── README.md
└── schema.png		# Database schema
```

