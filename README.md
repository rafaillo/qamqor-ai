# QamqorAI Monorepo

Ingredient-first AI medicine assistant inspired by Ada, Buoy, and Capsule. This monorepo includes a FastAPI backend and a Next.js 14 frontend with multilingual support (English, Russian, Kazakh).

## Projects

- `backend/` – FastAPI + SQLModel service providing ingredient checks, antibiotic guardrails, lab parsing, TB triage, journal, and pharmacy mock APIs.
- `frontend/` – Next.js 14 App Router UI with Tailwind CSS, React Hook Form, Zod validation, React-Leaflet maps, and localised copy.

## Quick start

```bash
docker-compose up --build
```

Frontend: http://localhost:3000

Backend: http://localhost:8000

Demo credentials for journal API: `demo@qamqor.ai` / `changeme`.

## Tooling

- ESLint + Prettier for TypeScript
- Jest + React Testing Library for UI tests
- Ruff-ready code style via `python -m ruff` (install separately if desired)
- Pytest for backend unit/integration coverage
- GitHub Actions CI runs linting and tests on pushes/PRs.

## Decision support only

All outputs are informational and must be reviewed by a healthcare professional.
