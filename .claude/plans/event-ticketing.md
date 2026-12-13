# Plan: Event Ticket Booking System (Incubyte TDD Kata)

## Context
Incubyte's hiring assessment asks for a full-stack Event Ticket Booking System, built test-first. Reviewers will look closely at **how** it is built: red-green-refactor commits, clean layers, SOLID, honest AI co-authorship, the `prompts/` history, a README with a test report, and optionally CI and a live deployment. The deadline is **13 Dec 2026, 10 PM IST**, about 34 hours away, so the plan keeps the core lean and adds extras only after the core works.

**Environment found:** the folder `c:\Users\anura\Desktop\incubyte proj` is empty (not a git repo, and the path contains a space, so every shell path is quoted). Installed: Python 3.13, uv 0.11, Node 20.18, npm 10.8, Git 2.47. **PostgreSQL 19 is running as a Windows service** (`postgresql-x64-19`). `psql` is not on PATH, which doesn't matter because the app and tests connect through Python. No Docker needed.

Skills used: **ponytail** (smallest complete change), **karpathy-guidelines** (think first, keep it simple, make only the changes needed, verify), **ecc** `tdd-workflow`, `fastapi-patterns` and `python-testing`, plus an `ecc:fastapi-reviewer` pass at the end of each backend stage.

---

## 1. Requirements checklist

### Endpoints (all under `/api`)
- [ ] `POST /auth/register`: public; always creates a normal **user**
- [ ] `POST /auth/login`: returns a JWT and the user's role, for the UI
- [ ] `POST /events`: admin only
- [ ] `GET /events`: needs a login; upcoming events only, sorted by `starts_at` ascending
- [ ] `GET /events/search`: needs a login; filters by name, venue, category, date range and price range; sorted by `starts_at` ascending
- [ ] `PUT /events/:id`: admin only
- [ ] `DELETE /events/:id`: admin only
- [ ] `POST /events/:id/book`: needs a login; body `{ "tickets": n }`
- [ ] `POST /events/:id/add-seats`: admin only; body `{ "seats": n }`
- [ ] `GET /bookings/me`: needs a login; sorted by `booked_at` descending; each item includes the event's name, code, venue and `starts_at`
- [ ] `POST /bookings/:id/cancel`: only the user who made the booking

### Business rules
- [ ] Unique event code on create **and** update; the update check excludes the event itself
- [ ] Tickets must be a whole number ≥ 1 and ≤ seats available. Invalid requests are rejected and **seats do not change**
- [ ] Past events cannot be booked
- [ ] A booking stores the user, event, tickets, total price (price at booking time × tickets), booked-at time and status
- [ ] Cancel: owner only, before the event starts, not twice. Cancelling returns the tickets to the event

### Edge-case tests (required)
- [ ] Concurrent bookings for the last seats: never oversell (`threading.Barrier`, real DB)
- [ ] Concurrent double cancel of the same booking: refunded once
- [ ] Tickets `0`, `-1`, `2.5`, `"2"`, `true`, more than available: rejected, seats unchanged
- [ ] Seats for add-seats `0`, `-1`, `2.5`, `"2"`, `true`: rejected; adding seats to a started event gives 400
- [ ] Duplicate code on create and on update; an update that keeps the same code succeeds
- [ ] Booking a past event
- [ ] Cancelling someone else's booking, cancelling twice, cancelling after the event started
- [ ] The booking total keeps its price after a price change
- [ ] No token, expired token, a token for a deleted user, a normal user calling an admin endpoint
- [ ] Register with `role: "admin"` in the body still gives a user; `User@Mail.com` and `user@mail.com` count as the same email
- [ ] Password longer than 72 bytes gives 422 (not a 500 from bcrypt)
- [ ] Deleting an event that has any booking gives 409
- [ ] Search: a date-only `date_to` includes events later that same day; empty strings (`?name=`) are ignored

### Frontend
- [ ] Register and login forms
- [ ] Dashboard of upcoming events, with search and filter
- [ ] Book button with a ticket count; disabled when sold out or started
- [ ] My Bookings page with Cancel only where cancelling is still possible
- [ ] Admin UI: add, edit and delete events, add seats
- [ ] Responsive and polished (Tailwind)

### Deliverables
- [ ] Red-green-refactor history; every AI-assisted commit has the co-author trailer
- [ ] README: explanation, setup from a fresh clone, screenshots, test report, "My AI Usage" (I draft the facts, you write the reflection), demo admin details
- [ ] `prompts/` folder with every AI session, unedited
- [ ] Extras: GitHub Actions CI and a live deployment

---

## 2. Architecture

### Request flow
`route` (HTTP only) → `service` (business rules) → `repository` (SQL only) → PostgreSQL.
Services raise **domain errors** (`DuplicateEventCode`, `NotEnoughSeats`, `EventAlreadyStarted`, `NotBookingOwner`, `EventHasBookings`…). One handler in `main.py` maps each to a status code and `{"detail": "<string>"}`. A custom `RequestValidationError` handler flattens 422s into **the same string `detail` shape**, so the frontend handles a single error format.

### Folder structure
```
incubyte proj/
├── backend/
│   ├── app/
│   │   ├── main.py            # app factory, lifespan (create_all), routers, error handlers, CORS from .env
│   │   ├── config.py          # pydantic-settings: DATABASE_URL, JWT_SECRET, TOKEN_MINUTES, CORS_ORIGINS
│   │   ├── database.py        # engine (pool sized for the concurrency test), session factory, get_db
│   │   ├── models.py          # User, Event, Booking
│   │   ├── security.py        # bcrypt hashing, JWT encode/decode (HS256 only)
│   │   ├── errors.py          # domain exceptions + HTTP mapping
│   │   ├── schemas/           # auth.py, events.py, bookings.py
│   │   ├── repositories/      # user_repository.py, event_repository.py, booking_repository.py
│   │   ├── services/          # auth_service.py, event_service.py, booking_service.py
│   │   ├── api/               # deps.py (current_user, require_admin), auth.py, events.py, bookings.py
│   │   └── scripts/create_admin.py
│   ├── tests/                 # conftest.py + test_auth, test_events, test_search, test_bookings, test_cancel, test_concurrency
│   ├── pyproject.toml
│   └── .env.example
├── frontend/src/
│   ├── api/client.js          # adds the token; a 401 (except on login) clears auth and redirects to /login
│   ├── auth/AuthContext.jsx
│   ├── pages/                 # Login, Register, Events, MyBookings, AdminEvents
│   ├── components/            # EventCard, BookingDialog, EventForm, SearchBar, Navbar, ProtectedRoute
│   └── lib/format.js          # money (Number(x).toFixed(2)), local↔UTC date helpers
├── .github/workflows/ci.yml
├── prompts/
├── .gitignore
└── README.md
```

### Data model
| Table | Columns | Constraints |
|---|---|---|
| `users` | id, name, email (stored lowercased), password_hash, role (`user`/`admin`), created_at | email unique |
| `events` | id, code, name, venue, category, starts_at (timestamptz), price (Numeric 10,2), seats_available, city, artist_name, artist_bio (all three optional), created_at | code unique, `CHECK seats_available >= 0`, `CHECK price >= 0` |
| `bookings` | id, user_id → users, event_id → events (**ON DELETE RESTRICT**), tickets, total_price (Numeric 10,2), status, booked_at, cancelled_at | `CHECK tickets >= 1` |

### Key design decisions
- **Locking order: always the event row first, then the booking row.** That fixed order prevents deadlocks.
  - *Book:* `SELECT event … FOR UPDATE` → check started and enough seats → decrement the seats → insert the booking → commit.
  - *Cancel:* read `booking.event_id` (no lock) → `SELECT event … FOR UPDATE` → `SELECT booking … FOR UPDATE` → check owner, `status == confirmed` and not started, **all under the locks** → mark cancelled and add the seats back → commit. This is why a simultaneous double cancel refunds only once.
  - *Add seats:* an atomic `UPDATE events SET seats_available = seats_available + :n WHERE id = :id`, after checking under a row lock that the event hasn't started. No read-modify-write.
- **Strict validation:** `StrictInt` with `ge=1` for `tickets` and `seats` rejects `"2"`, `2.5`, `0`, `-1` and `true` before any DB work, so seats can't change.
- **Event schemas:** `starts_at` must include a timezone (naive values are rejected) and is stored in UTC. The update schema uses `extra="forbid"`, so sending `seats_available` gives 422. Editing an event that has already started gives 400. Creating or moving an event into the past gives 400.
- **Delete:** rejected with 409 if the event has **any** booking, confirmed or cancelled. The foreign key is `RESTRICT` as a backstop, so the database never answers with a 500 or silently cascades.
- **Search:** blank strings are ignored; name, venue and city match partially, ignoring case; category matches exactly; prices are inclusive; `date_from` means `>= start of that day (UTC)`; `date_to` means `< start of the next day (UTC)`; filters combine with AND. Route order puts `/events/search` before any `/events/{id}`.
- **Auth:** emails are `.strip().lower()`'d on register and login. Passwords must be 8 to 72 **bytes**, checked in the schema (422). `current_user` decodes with `algorithms=["HS256"]`, loads the user by `sub` from the DB and uses the **DB role**, so a deleted user or a demoted admin loses access immediately. `JWT_SECRET` must be at least 32 bytes. The register schema has no role field, and an extra `role` is ignored.
- **Price snapshot:** `total_price` is computed and stored when the booking is made.
- **Responses:** Decimal values are serialized as strings (the Pydantic v2 default); tests assert strings, and the UI formats them with `toFixed(2)`.
- **Tests:** a real Postgres `ticketing_test` database, emptied with `TRUNCATE … RESTART IDENTITY CASCADE` after each test (concurrency needs real commits). `conftest.py` checks the connection up front, so a down database shows as a setup error, never as a fake "red". The concurrency test uses N=10 threads (below the pool of 5+10), each with its own session, released together by a `threading.Barrier`.
- **Dates in the UI:** `datetime-local` values are converted with `new Date(v).toISOString()` before sending, and UTC is converted back to local time for display and for pre-filling the edit form.
- **CORS:** `allow_origins` comes from `CORS_ORIGINS` in `.env` (the local Vite URL, later the Vercel URL).

### Dependencies (approve or adjust)
- Backend: `fastapi`, `uvicorn[standard]`, `sqlalchemy>=2`, `psycopg[binary]`, `pydantic-settings`, `pyjwt`, `bcrypt`, `email-validator`. Dev: `pytest`, `pytest-cov`, `httpx`, `ruff`.
- Frontend: `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tailwindcss/vite`. Dev: `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`.

---

## 3. Build order (stop after each stage for your "continue")
1. **Setup:** `git init`, set `user.name`/`user.email` locally to `Priyanka Sharma <priyanka.sharma2k37@gmail.com>` (you confirm this matches your GitHub account), `.gitignore`, uv project, config, DB engine, the test DB fixture, health test. A Python one-off creates the `ticketing` and `ticketing_test` databases. **You type the Postgres password into `backend/.env` yourself; it never goes in the chat**, because the chat transcript gets committed to `prompts/`.
2. **Auth (TDD):** register → email normalization → password limits → login → `current_user` (no token, expired, deleted user) → `require_admin` → the create_admin script.
3. **Events (TDD):** create (validation, duplicate code, past date) → list → search filters one at a time (including the `date_to` and blank-string cases) → update (self-code OK, duplicate 409, extra field 422, started 400) → delete (409 with bookings) → add-seats (validation, started 400).
4. **Bookings (TDD):** book → validation matrix → past event → too many → concurrent booking test → my bookings (with event details) → cancel (owner, twice, started, seats returned) → concurrent double-cancel test → price snapshot.
5. **Frontend:** Vite + React + Tailwind, auth context with a 401 redirect, dashboard and search, booking dialog, My Bookings, admin pages. Vitest tests for the Book-button disabled rule, the Cancel visibility rule, booking dialog validation and the error-message parsing in `client.js`.
6. **CI and deployment:** a GitHub Actions workflow with a Postgres service image (`postgres:17`, unless 19 is confirmed on Docker Hub when we get there; we use no 19-only features). It runs ruff, pytest with coverage, Vitest and the build. Backend on Render, database on Neon, frontend on Vercel. **Seed one demo admin** on the live database and list its login in the README.
7. **README:** explanation, setup, screenshots, test report, "My AI Usage" facts, demo admin and the `create_admin` command. A reminder to export the sessions to `prompts/`.

### Commit protocol for every behaviour
1. Failing test → run it → show the real output → commit `test: …` (red).
2. The least code that passes → run **all** tests → commit `feat: …` (green).
3. A real improvement → commit `refactor: …`.
**Trailer:** the assessment literally says *"add two empty lines, followed by the co-author trailer"*, and your prompt says the same, so I keep two blank lines:
`Co-authored-by: Claude Code <AI@users.noreply.github.com>`
I commit with `git commit --cleanup=verbatim -F <msgfile>`, because git's default cleanup would collapse the two blank lines into one. On the first commit I run `git interpret-trailers --parse` to show that git still recognises the trailer.

---

## 4. Ambiguities, resolved
| # | Question | Choice |
|---|---|---|
| 1 | Do events need a login to view? | Yes, as the spec says. Visitors are sent to login. |
| 2 | Does search include past events? | No, upcoming only. |
| 3 | Search matching | As described in "Search" above. |
| 4 | Categories | concert, conference, sports, theatre, other. |
| 5 | PUT semantics | Partial update; `extra="forbid"`; seats change only through add-seats. |
| 6 | Deleting an event with bookings | 409 if **any** booking exists; FK `RESTRICT`. |
| 7 | An event in the past: create, move, or edit once started | 400. |
| 8 | Add seats to a started event | 400. |
| 9 | Status codes | 400 business rule, 401 not logged in or bad token, 403 not allowed, 404 not found, 409 conflict, 422 malformed input (string detail). |
| 10 | Token lifetime | 60 minutes from `.env`; no refresh tokens. |
| 11 | Schema creation | `create_all()` in `lifespan`, marked `shortcut:`; upgrade to Alembic when the schema has to change in production. |
| 12 | Frontend language | JavaScript (JSX). |
| 13 | Git remote | Local `git init` now; the GitHub remote is added at stage 6. |

---

## 5. Verification
- `cd "backend" && uv run pytest --cov=app` against the real Postgres, with the full suite green and real output at every stage.
- `npm test` and `npm run build`; then run both servers and click through register → book → my bookings → cancel → admin CRUD, and take screenshots.
- A fresh clone into a temp folder, following only the README.
- CI green; the live URL works end to end with the demo admin.

## Reminders
- Never paste secrets (DB password, Neon URL, JWT secret, hosting tokens) into the chat; the transcripts are committed.
- Export every Claude Code session unedited into `prompts/` (the `.jsonl` files under `C:\Users\anura\.claude\projects\<this-project>\`).
- Commit only `.env.example`, never `.env`.
