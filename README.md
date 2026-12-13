# Admit One: Event Ticket Booking System

A full-stack web app for finding events and booking tickets, with a FastAPI backend, a PostgreSQL
database and a React single-page frontend. Built test-first as a TDD kata.

**Contents:** [About](#about) · [Live deployment](#live-deployment) ·
[Project structure](#project-structure) · [Architecture](#architecture) ·
[Local setup](#local-setup) · [Testing and CI](#testing-and-ci) · [Screenshots](#screenshots) ·
[My AI Usage](#my-ai-usage)

## About

Admit One sells tickets for concerts, conferences, sports, theatre and other events.

**Users can:**

- register and log in (JWT authentication);
- browse upcoming events, and search them by name, venue, city, category, date range and price range;
- book one or more tickets, then see each booking with a ticket reference and QR code;
- cancel their own bookings before the event starts.

**Admins can** create, edit and delete events and add seats.

**Business rules the API enforces:**

- Event codes are unique.
- A booking is a whole number of tickets, at least 1 and no more than the seats available.
- An event that has started cannot be booked, and its bookings cannot be cancelled.
- A booking keeps the total price paid at the time of booking.
- Cancelling returns the seats, and a booking cannot be cancelled twice.

**Stack:** FastAPI, SQLAlchemy 2, PostgreSQL (`psycopg`), React (Vite, JSX), Tailwind CSS,
Framer Motion.

## Live deployment

| What | Link |
|---|---|
| Frontend (Vercel) | <https://incubyte-proj.vercel.app> |
| Backend API (Render) | <https://incubyte-proj.onrender.com> (health check: [`/api/health`](https://incubyte-proj.onrender.com/api/health)) |
| Interactive API docs | <https://incubyte-proj.onrender.com/docs> |

> Render's free tier sleeps when idle, so the first request can take about 30–50 seconds.

Sign up at `/register`, or with "Sign Up" on `/login`. No admin password is published for the live
site; the admin dashboard is shown in [Screenshots](#screenshots), and you can create your own admin
in a [local setup](#local-setup). Admin access for reviewers is available on request.

## Project structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/            HTTP only: routes and dependencies
│   │   ├── services/       business rules
│   │   ├── repositories/   database queries
│   │   ├── schemas/        request and response validation
│   │   ├── scripts/        create databases, create admin, seed demo data
│   │   ├── models.py       database tables
│   │   ├── security.py     password hashing and tokens
│   │   ├── errors.py       domain errors and their HTTP responses
│   │   ├── config.py       settings from the environment
│   │   ├── database.py     engine and sessions
│   │   └── main.py         application entry point
│   └── tests/              pytest suite
├── frontend/
│   └── src/
│       ├── pages/          Login, Events, MyBookings, AdminEvents
│       ├── components/     UI building blocks
│       ├── api/            API client
│       ├── auth/           login state
│       ├── lib/            formatting, cities and hooks
│       └── test/           Vitest tests
├── specs/                  one spec per stage, and a checklist
├── prompts/                AI session transcripts
├── docs/screenshots/       images used in this README
├── .github/workflows/      CI
├── render.yaml             backend deployment blueprint
└── CLAUDE.md               instructions given to Claude Code
```

## Architecture

Requests flow one way: `api/` → `services/` → `repositories/` → PostgreSQL. Services raise the errors
in `app/errors.py`, and one handler turns them into `{"detail": "..."}`.

### Security and auth

- Passwords are hashed with bcrypt and must be 8 to 72 UTF-8 bytes (72 is bcrypt's limit).
- Login returns an HS256 JWT. The role is read from the database on every request, not trusted from
  the token.
- Public registration always creates a normal `user`. Admins are made only by a command-line script.
- Validation errors report the field and the reason, never the submitted value, so a password is not
  echoed back.
- The API refuses to start with a `JWT_SECRET` shorter than 32 characters.

### Concurrency and data integrity

- Booking locks the event row (`SELECT ... FOR UPDATE`), so simultaneous requests cannot oversell.
- Cancellation locks the event row and then the booking row. The fixed order (event before booking)
  prevents deadlocks, and checking the status under both locks prevents a double refund.
- `total_price` is stored on the booking as `Numeric(10, 2)`, so a later price change does not
  alter it. Money is never a float.
- "My bookings" loads events with `joinedload(Booking.event)`, avoiding N+1 queries.
- An event with bookings cannot be deleted (`ON DELETE RESTRICT`).

### Frontend

- Routes: `/login`, `/register`, `/` (events), `/bookings` and an admin-only `/admin`.
- Each ticket has a reference such as `TKT-CODE-000001` and a QR code (`qrcode.react`) holding no
  personal data.
- "Near you" matches your location to the nearest city in a built-in list. Coordinates never leave
  the browser.

### API

| Method and path | Who |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | anyone |
| `GET /api/events`, `GET /api/events/search` | logged in |
| `POST /api/events/{id}/book` | logged in |
| `GET /api/bookings/me`, `POST /api/bookings/{id}/cancel` | logged in (own bookings) |
| `POST /api/events`, `PUT` and `DELETE /api/events/{id}`, `POST /api/events/{id}/add-seats` | admin |
| `GET /api/health` | anyone |

## Local setup

**You need:** Python 3.13, [`uv`](https://docs.astral.sh/uv/), Node 20+ and a running PostgreSQL.

### 1. Clone and configure the backend

```sh
git clone https://github.com/Priyankashhh/incubyte-proj.git
cd incubyte-proj/backend
cp .env.example .env
```

Edit `backend/.env`:

| Variable | Value |
|---|---|
| `DATABASE_URL` | the app database, with your PostgreSQL password |
| `TEST_DATABASE_URL` | a different database whose name ends in `_test` |
| `JWT_SECRET` | 32+ characters; `python -c "import secrets; print(secrets.token_urlsafe(48))"` |

URL-encode special characters in the password (`@` is `%40`, `#` is `%23`).

### 2. Create the databases and an admin, then run the API

Run these from `backend/`:

```sh
uv sync
uv run python -m app.scripts.create_databases
uv run python -m app.scripts.create_admin admin@example.com "Site Admin"   # prompts for a password
uv run python -m app.scripts.seed_demo    # optional: six demo events, local databases only
uv run uvicorn app.main:app --reload
```

The API is at <http://127.0.0.1:8000> and its docs at <http://127.0.0.1:8000/docs>.

### 3. Run the frontend

In a second terminal, from the repository root:

```sh
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5173>.

## Testing and CI

| Where | Command | Checks |
|---|---|---|
| `backend/` | `uv run ruff check .` | lint |
| `backend/` | `uv run pytest --cov=app` | API, business rules, concurrency, coverage |
| `frontend/` | `npm test` | component and page tests (Vitest) |
| `frontend/` | `npm run build` | production build |

The backend tests need a running PostgreSQL. As a safety guard they refuse to run unless the
`TEST_DATABASE_URL` database name ends in `_test` and differs from the `DATABASE_URL` one, so they
cannot wipe real data.

### Test report

From a fresh clone on 2026-12-13, at the code in commit `19bc3aa`:

```
$ uv run ruff check .
All checks passed!

$ uv run pytest --cov=app
TOTAL                                      665     43    94%
171 passed, 1 warning in 202.69s (0:03:22)

$ npm test
 Test Files  11 passed (11)
      Tests  72 passed (72)

$ npm run build
✓ built in 13.41s
```

Most uncovered lines are command-line entry points (`create_databases.py`, `seed_demo.py`).

**CI:** GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs on every push
and on pull requests to `main`: one job lints and tests the backend against PostgreSQL 16, the other
tests and builds the frontend on Node 20.

## Screenshots

### Log in and sign up

![Login page](docs/screenshots/login.png)

### Events

![Events home page with the featured TV wall](docs/screenshots/hero.png)

![Search, city filters and upcoming events](docs/screenshots/hero2.png)

![Event cards, including a sold-out event](docs/screenshots/hero3.png)

![Artists in your district](docs/screenshots/hero4.png)

### My bookings

![Confirmed tickets with QR codes](docs/screenshots/bookings.png)

![Cancelled bookings](docs/screenshots/bookings2.png)

### Admin

![Admin dashboard for managing events](docs/screenshots/admin.png)

## My AI Usage

- **Claude Code** was used across all seven stages:
  - Spec-Driven Development: each stage has a spec in [`specs/`](specs/) written before its code.
  - TDD: a failing `test:` commit, then the `feat:` commit that passes it. History is never
    squashed or rebased.
  - Skills and plugins, including a TDD workflow, frontend design, web interface guidelines and
    Ponytail code review.
  - A fact-forcing hook that made the assistant state what a command was for before running it.
- **Gemini** was used for architecture review and prompt planning.
- AI chat history is in [`prompts/`](prompts/): the unedited Claude Code session transcripts, and
  [public share links to the Gemini sessions](prompts/gemini-share-links.md).

### AI co-authorship

Every AI-assisted commit names the AI as a co-author, with two empty lines before the trailer:

```
docs: add README and stage 7 verification notes


Co-authored-by: Claude Code <AI@users.noreply.github.com>
```

Commits without the trailer only add exported session transcripts. To list the co-authors:

```sh
git log --format="%h %s | %(trailers:key=Co-authored-by,separator=%x2C)"
```

### My reflection

AI tools (Claude Code for implementation and Gemini for architecture review and prompt planning) helped me stay disciplined with strict test-first development across seven stages—writing specs, failing tests against a real PostgreSQL test database, and minimal code to pass. I learned quickly not to rely on AI verification alone: Claude only previewed the frontend with stand-in data, and its first Stage 5 UI felt flat and monotonous, so I redirected the design toward a dark-maroon poster aesthetic, added an explicit order review and cancellation policy, and manually tested the full flows against my live FastAPI backend. I owned the workflow and product decisions throughout—running one stage per feature branch, enforcing --no-ff merges without rewriting history, approving Stage 4's row-locking and overflow rules, and keeping review fixes scoped to Critical and High findings (such as the connection-pool stall under burst load) to stay on schedule. Deploying live on Neon, Render, and Vercel also taught me how much environment configuration matters, from fixing Render's uv start command to wiring CORS and verifying production seeding safely. Next time, I would deploy a thin end-to-end slice much earlier in the day and double-check transcript exports right after each stage instead of rushing deployment and wrap-up in the final hour.
