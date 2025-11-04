# QamqorAI Delivery Plan

## 1. Foundation & Infrastructure (Week 1)
- Finalise monorepo structure (backend, frontend, shared tooling) and configure Docker, CI, linting, and formatting.
- Implement base FastAPI app with health check, JWT auth scaffold, SQLite models, and seed demo user.
- Create Next.js App Router shell with Inter typography, Tailwind theme tokens, global layout, and language switching powered by JSON dictionaries.

## 2. Core Ingredient Safety MVP (Week 2)
- Build YAML-driven rules engine for allergies, interactions, flags, badges, and evidence references.
- Expose `/ingredients/check` endpoint with unit/integration tests.
- Design ingredient suitability form with React Hook Form + Zod, show result cards with safety/effectiveness reasons, badges, and disclaimer banner.

## 3. Expanded Clinical Guards (Week 3)
- Implement antibiotic misuse guardrail endpoint and UI with stewardship messaging.
- Deliver TB triage scoring, clinic mock data, and Leaflet-powered map cards with responsive layout.
- Stub OCR service, create lab parser endpoint consuming pasted tables, and render bilingual summaries in the Labs page.

## 4. Engagement Features (Week 4)
- Add journal endpoints backed by SQLite with JWT auth; build adherence diary UI with calendar-style list and trends.
- Create pharmacy mock provider with search + order endpoints, integrate Leaflet markers and CTA drawer in frontend.
- Polish UX details (loading states, toasts, accessibility tweaks) and expand locale strings (EN/RU/KK).

## 5. Quality & Launch Readiness (Week 5)
- Harden auth + CORS, document environment setup, add privacy page copy, and ensure data minimisation messaging.
- Expand automated tests (pytest coverage for rules engine branches, Jest snapshots, smoke tests for pages).
- Run cross-browser smoke tests, optimise bundle (code-splitting, map lazy-load), and prepare release notes.
