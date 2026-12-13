# Stage 1: Setup
> **Spec Status:** Documented retroactively after implementation and verified against existing tests.

## 1. Overview & Goal (Why & What)
A runnable FastAPI + SQLAlchemy 2 + PostgreSQL skeleton with safe configuration and a safe test database, so later stages can be built test-first.

## 2. Dependencies & Scope
- Depends on: PostgreSQL running locally, Python 3.13, uv.
- Out of scope: auth, events, bookings, frontend, CI, migrations (Alembic).

## 3. Functional Requirements & Interfaces
- `GET /api/health` (public): 200 `{"status": "ok"}`.
- Settings from env or `backend/.env`: `DATABASE_URL`, `TEST_DATABASE_URL`, `JWT_SECRET`, `TOKEN_MINUTES`, `CORS_ORIGINS`.
- Scripts: `uv run python -m app.scripts.create_databases`.
- Files: `app/{main,config,database}.py`, `app/scripts/create_databases.py`, `tests/{conftest,db_guard}.py`, `.env.example`, `.gitignore`.

## 4. Constraints & Implementation Rules
- `.env` is never committed; settings errors never echo secrets.
- `JWT_SECRET` is at least 32 characters; an `@` in the DB password must be URL-encoded.
- Tests run only against a separate database whose name ends in `_test`.
- Tables are created by `create_all` at startup (`shortcut:` it never alters tables).

## 5. Edge Cases
- Malformed database URL: startup fails without printing it.
- Test URL missing, equal to the dev database, or not ending `_test`: pytest refuses to run.
- Database down: pytest exits with a setup error, not a failing test.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S1-01 | Health endpoint answers | `tests/test_health.py::test_health_reports_ok` | Run the API, call `GET /api/health` in `/docs` | [ ] |
| S1-02 | Unsafe database URL rejected, never echoed | `tests/test_config.py::test_unsafe_database_url_is_rejected_without_echoing_it` | Put two `@` in `DATABASE_URL`, start the API, check the error, restore | [ ] |
| S1-03 | Settings errors hide secrets | `tests/test_config.py::test_validation_errors_do_not_echo_secrets` | Set a short `JWT_SECRET`, start the API, check the error, restore | [ ] |
| S1-04 | Tests refuse a non-test database | `tests/test_db_guard.py::test_refuses_anything_but_a_dedicated_test_database`<br>`tests/test_db_guard.py::test_accepts_a_separate_database_ending_in_test` | Point `TEST_DATABASE_URL` at the dev database, run pytest, restore | [ ] |
| S1-05 | Databases can be created from a fresh clone | None (manual only) | Run `create_databases` twice: no error the second time | [ ] |
| S1-06 | `.env` is not tracked by git | None (manual only) | `git ls-files` lists only `.env.example` | [ ] |
