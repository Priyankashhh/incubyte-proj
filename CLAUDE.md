# Event Ticket Booking System

Graded TDD kata. FastAPI + SQLAlchemy 2 + PostgreSQL backend, React + Tailwind frontend.
Full checklist, design and build order: `.claude/plans/event-ticketing.md`.

## Commands (from `backend/`)
- Create databases: `uv run python -m app.scripts.create_databases`
- Tests: `uv run pytest --cov=app`
- Lint: `uv run ruff check .`
- Run API: `uv run uvicorn app.main:app --reload`

## Architecture
`api/` (HTTP only) -> `services/` (business rules) -> `repositories/` (SQL only).
Services raise errors from `errors.py`; one handler turns them into `{"detail": "..."}`.

## Git and TDD
- One stage = one branch (`feature/<name>`), merged with `--no-ff`.
- IMPORTANT: never squash, rebase or amend; the red -> green history is graded.
- Per behaviour: failing test, run it, commit `test:`; least code, all tests, commit `feat:`.
- A broken setup (database down, import typo) is not a valid red.
- AI-assisted commits end with two blank lines, then
  `Co-authored-by: Claude Code <AI@users.noreply.github.com>`.
  Commit with `git commit --cleanup=verbatim -F <file>` so the blank lines survive.

## Never
- Commit or print `.env`; only `.env.example`.
- Let public registration create an admin.
- Delete or weaken a test to make it pass.
- Use float for money, or build SQL with f-strings.
- Add a dependency, delete files or force-push without asking.
- Claim something works without running it.

## Working style
Stop after each stage: plain-English summary, real test output, 3 interview Q&As, wait for "continue".
