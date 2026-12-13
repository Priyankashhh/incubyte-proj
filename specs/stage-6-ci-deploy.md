# Stage 6: CI and Deployment (required)
> **Spec Status:** Written prior to implementation — Spec-Driven Development.

## 1. Overview & Goal (Why & What)
A live, working system and a green CI run. Both are required, not extras.

## 2. Dependencies & Scope
- Depends on: Stages 1 to 5; the GitHub remote; Vercel, Render and Neon accounts.
- Out of scope: custom domain, Docker images, staging environment, Alembic, monitoring.

## 3. Functional Requirements & Interfaces
| Target | What runs | Configuration |
|---|---|---|
| Neon | PostgreSQL | connection string |
| Render | FastAPI backend (`uvicorn app.main:app`, `$PORT`) | `DATABASE_URL`, `JWT_SECRET`, `TOKEN_MINUTES`, `CORS_ORIGINS` |
| Vercel | React build | `VITE_API_BASE_URL` |
| GitHub Actions | ruff, pytest with coverage, Vitest, frontend build | Postgres service, throwaway CI secrets |

- Files: `.github/workflows/ci.yml`, `render.yaml`, `frontend/vercel.json` (SPA rewrite), `app/config.py` (origins, URL scheme), `app/database.py` (connection recycling).

## 4. Constraints & Implementation Rules
- Secrets live only in the hosting dashboards; never in git, logs or chat.
- **CORS trailing-slash fix:** strip a trailing `/` from each configured origin (test first). No `*`.
- Neon's `postgres://` or `postgresql://` URL is rewritten to `postgresql+psycopg://`; keep `sslmode=require`.
- `seed_demo` refuses remote databases. Seeding the live demo calls `seed(db, DEMO_EVENTS)` directly, once, on purpose.
- Demo admin is seeded on the live database with `create_admin`; use a password that exists only for this demo.
- CI runs on every push and pull request.

## 5. Edge Cases
- `CORS_ORIGINS` saved with a trailing slash: requests still work.
- Deep link or refresh on `/bookings`: the app loads, not a 404.
- Render cold start: the frontend shows its waking state.
- Neon drops an idle connection: `pool_pre_ping` reconnects.
- Unknown origin: no CORS allow header.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S6-01 | CI is green | None (manual only) | Open the Actions tab | [ ] |
| S6-02 | CORS allows the frontend, with or without a trailing slash | `test_cors_origins_are_trimmed_without_trailing_slashes_or_blanks`, `test_preflight_allows_only_the_configured_frontend` | Use the live site; check the console | [ ] |
| S6-03 | Database live on Neon | None (manual only) | Register on the live site, see the row in Neon | [ ] |
| S6-04 | Backend live on Render | None (manual only) | Open the live `/api/health` and `/docs` | [ ] |
| S6-05 | Frontend live on Vercel, deep links work | None (manual only) | Refresh on `/bookings` | [ ] |
| S6-06 | Demo admin works on the live site | None (manual only) | Log in as demo admin, create an event | [ ] |
| S6-07 | Full flow works live | None (manual only) | Register, book, view ticket, cancel | [ ] |
| S6-08 | Neon URLs work and dropped connections are replaced | `test_hosted_database_urls_use_the_psycopg_driver`, `test_engine_replaces_connections_neon_has_dropped` | Open the live site after 10 idle minutes | [ ] |
