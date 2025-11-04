# QamqorAI Backend

FastAPI + SQLModel service powering the ingredient-first safety checks, TB triage, lab parsing, pharmacy pilot, and adherence journal APIs.

## Setup

```bash
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Environment variables:

- `DATABASE_URL` (default `sqlite:///./qamqorai.db`)
- `FRONTEND_ORIGIN` (default `http://localhost:3000`)
- `SECRET_KEY` for JWT signing
- `COOKIE_SECURE` to enable HTTPS-only cookies in production

## Tests

```bash
pytest
```

The demo database seeds a `demo@qamqor.ai` account with password `changeme` for journal endpoints.
