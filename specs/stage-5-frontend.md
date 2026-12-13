# Stage 5: Frontend
> **Spec Status:** Written prior to implementation — Spec-Driven Development.

## 1. Overview & Goal (Why & What)
A React + Tailwind single-page app: a dark-maroon poster-collage event discovery experience (District-style rhythm) with tactile print tickets, covering every user and admin action.

## 2. Dependencies & Scope
- Depends on: Stages 2 to 4 endpoints. No backend changes planned.
- Packages (approved 2026-12-13; `vite` and `@vitejs/plugin-react` added as the scaffold): `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tailwindcss/vite`, `qrcode.react`; dev `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`. Approved for the redesign: `framer-motion`, `lucide-react`.
- Out of scope: payment, QR scanning or verification, maps, third-party geocoding, TypeScript, public browsing without login.

## 3. Functional Requirements & Interfaces
| Route | Access | Content |
|---|---|---|
| `/login`, `/register` | public | Poster collage beside a frosted-glass card with a typed headline and Log In / Sign Up toggle; `/login` adds a password show/hide toggle, a forgotten-password note and an Admin Login text link |
| `/` | logged in | CRT TV wall, category strip, location and search dock, event grid, artists |
| `/bookings` | logged in | Printed ticket stubs |
| `/admin` | admin | KPI strip, event list, create and edit modal, add seats, delete |

- **Admin sign-in:** the same login endpoint; a non-admin is told it has no admin access and no token is kept.
- **Backdrop:** maroon velvet with grain and vignette; a gold border frame and lotus corners on wide screens, all inline SVG or CSS.
- **Profile menu:** email and role from the stored session (no new endpoint), My bookings, Admin for admins, Log out. The city pill shows on `/` only.
- **Money:** rupees with Indian grouping; paise only when not zero.
- **Policy, FAQ, footer:** the cancellation line in the booking modal and on `/bookings`; four questions under discovery; a footer with working links only.
- **Nav:** floating glass bar with the wordmark, a city pill (jumps to the city picker), Events, My bookings, Admin (admins only) and Log out.
- **Hero:** a wall of retro CRT televisions showing the next 3 to 4 upcoming events. The main set carries a LIVE ON AIR badge, price, seats or stamp, Book Now and See More; choosing a side set swaps it onto the main screen. Screens power on in turn. With no events, one standby screen (admins get Open Admin Dashboard).
- **Categories:** All plus the five backend categories across the full width, filtering through `GET /api/events/search`.
- **Search:** one box matches event name or venue (two search requests, merged, because the API combines `name` and `venue` with AND). Date and price filters sit behind a toggle. Clear filters resets everything.
- **Location:** `navigator.geolocation` matched in the browser, plus city pills including All cities, in step with the nav pill. The chosen city narrows the grid; other spellings (for example Bangalore) count as the same city.
- **Artists:** cards for upcoming events that have `artist_name`, with See More and Book. Hidden when there are none.
- **Details and booking modal:** labelled facts, artist bio, quantity stepper, live total, Confirm Booking, then a link to the ticket stub.
- **My Bookings:** counts of confirmed and cancelled passes, stubs with QR code, Cancel Booking only while the event has not started.
- **Admin:** upcoming events, seats available and sold-out counts; Create Event and Edit share one modal; inline add seats; delete with inline confirmation.
- **Cold start:** a visible "waking the server" state when a request is slow.
- Files: `frontend/src/{api,auth,pages,components,lib}`.

## 4. Constraints & Implementation Rules
- Auth wall stays: visitors are sent to `/login`. A 401 (except on login) clears the session and redirects. The UI role check is cosmetic; the server enforces it.
- Money is shown in rupees with Indian grouping, paise only when not zero; dates in local time, sent as ISO UTC.
- QR encodes only the booking reference, no personal data.
- Show server `detail` messages as plain text; no `dangerouslySetInnerHTML`.
- Every control works against the existing API: no social or OTP sign-in buttons.
- Responsive, keyboard usable, labelled inputs, readable contrast. Motion respects `prefers-reduced-motion`.
- Coordinates are matched to the nearest city from a built-in list, so no location leaves the browser.

## 4a. Clarifications

**Visual tokens**
| Token | Value |
|---|---|
| Canvas (deep maroon) | `#180408` to `#2B0710`, glow `#5C0E22` / `#7A122B` |
| Ink on dark | `#FFFFFF`, soft cream `#E9DFD3` |
| Accent (acid yellow) | `#FFE033` |
| Frosted glass | `bg-white/10`, `backdrop-blur-xl`, `border-white/15` |
| Aged ticket paper | `#F4EFE6` / `#EFE9DC`, ink `#121110` |
| Stamp crimson | `#B91C1C` (tickets and stamps only) |

**Fonts** (Google Fonts, `display=swap`)
- UI and display: `Plus Jakarta Sans`, fallback `system-ui, sans-serif`.
- Poster titles on ticket artwork: `Anton`, fallback `Impact, "Arial Narrow", sans-serif`.
- Codes, dates, prices, collage tags: `Space Mono`, fallback `ui-monospace, "Courier New", monospace`.

**Motifs and artwork**
- Ticket stubs keep scalloped edges, dashed tear-lines and rubber stamps (`SOLD OUT`, `CANCELLED`, `STARTED`).
- `getEventArtwork(event)` picks an Unsplash photo from the category and a hash of the event code, over a maroon gradient that shows when the photo cannot load.
- Visual references are in `reference_designs/` (local only, not committed). They set the mood; no artwork is copied.

**Backend contract**
- `PUT /api/events/{id}` rejects `seats_available` with 422 (`extra="forbid"`). The edit modal has no seats field; top-ups go only through `POST /api/events/{id}/add-seats`.
- Blank optional fields (`city`, `artist_name`, `artist_bio`) are sent as `null`.
- `VITE_API_BASE_URL`, default `http://127.0.0.1:8000`, trailing slash stripped; `frontend/.env.example` is committed.
- The dev server runs on `http://localhost:5173`, the origin `CORS_ORIGINS` allows.
- QR payload (`QRCodeSVG`): `TKT-<event.code>-<booking.id padded to 6 digits>`.
- `starts_at` is shown in local time. Admin `datetime-local` values are sent as ISO UTC. Search `date_from` and `date_to` are sent as `YYYY-MM-DD` (the server reads them as UTC days).

**Behaviour**
- "Waking up the box office server..." appears when the first load of a page takes more than 1.5 s.
- A detected position more than 100 km from every listed city counts as "too far".

**Dev data**
- `uv run python -m app.scripts.seed_demo` (6 events) or `seed_dev` (8 events) adds sample upcoming events to a local development database. It refuses a `_test` database or a remote host.

## 5. Edge Cases
- Location denied, unsupported or far from every city: manual city picker.
- No events, or none for a filter: an empty state, not a blank page.
- Fewer than 3 events: hero shows what exists.
- Seats taken between viewing and booking: show the 400 message and refresh.
- No artist data: the spotlight hides.
- Photo blocked or offline: the gradient artwork remains.
- Double click on Book or Cancel: button disabled while the request runs.
- Server unreachable: error with retry.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S5-01 | Register and login | `S5-01 logs in and stores the session`<br>`S5-01 shows the server message for a wrong password`<br>`S5-01 registers, logs in and opens the events page`<br>`S5-01 switches between Log In and Sign Up with the segmented toggle`<br>`S5-01 the Sign Up toggle is the only way to switch modes on the login card`<br>`S5-01 Admin Login takes an admin straight to the dashboard`<br>`S5-01 Admin Login refuses a normal account and keeps no token`<br>`S5-01 types the headline out one character at a time`<br>`S5-01 shows and hides the password, and explains a forgotten one` | Register, log in, try a wrong password | [ ] |
| S5-02 | Auth wall and 401 redirect | `S5-02 sends a logged-out visitor to the login page`<br>`S5-02 clears the session and returns to login when the API answers 401`<br>`S5-02 logs out from the masthead`<br>`S5-02 the profile menu shows who is signed in and closes on an outside click` | Open `/` logged out; corrupt the stored token | [ ] |
| S5-03 | TV wall hero of 3 to 4 events, Book Now and See More | `S5-03 puts the next event on the main TV and up to three beside it`<br>`S5-03 shows only the TVs it has events for`<br>`S5-03 swaps a side TV onto the main screen`<br>`S5-03 stamps sold-out and started events and disables Book Now`<br>`S5-03 says 1 seat, not 1 seats, for the last one`<br>`S5-03 shows a standby screen and a single empty state when there are no events`<br>`S5-03 offers an admin the dashboard from the standby screen`<br>`S5-03 gives an event the same artwork every time, chosen by its category`<br>`S5-03 still finds artwork for an unknown category` | Check on desktop and phone widths | [ ] |
| S5-04 | Geolocation with manual city fallback | `S5-04 matches the location to the nearest listed city without sending it anywhere`<br>`S5-04 falls back to the city picker when location is denied`<br>`S5-04 falls back when location is unsupported or far from every listed city`<br>`S5-04 the nav city pill and the dock pills stay in step` | Allow, then deny, the location prompt | [ ] |
| S5-05 | Search, city and category filtering | `S5-05 lists every upcoming event before any filter`<br>`S5-05 one search box matches event names or venues`<br>`S5-05 filters by category from the icon strip and All resets it`<br>`S5-05 sends date and price filters as the API expects them`<br>`S5-05 narrows the grid to a city picked from the chips`<br>`S5-05 offers to clear the filters when nothing matches`<br>`S5-05 the city pill only shows where events are being browsed`<br>`S5-05 counts the applied filters on the Filters button` | Combine filters, then clear them | [ ] |
| S5-06 | Event details and Artist spotlight | `S5-06 See more opens the event details under labelled facts`<br>`S5-06 closing the details returns focus to the button that opened them`<br>`S5-06 clicking the card itself opens the details`<br>`S5-06 answers the four common questions and ends with working footer links`<br>`S5-06 spotlights each artist once with their bio and next show`<br>`S5-06 books the artist's show from the spotlight`<br>`S5-06 hides the spotlight when no event names an artist` | Press See More on an event with and without an artist | [ ] |
| S5-07 | Book with validation; disabled when sold out or started | `S5-07 previews the total and books the chosen number of tickets`<br>`S5-07 refuses a ticket count outside 1 to the seats available`<br>`S5-07 disables the button while the booking is being made`<br>`S5-07 shows the server's 400 and refreshes the seats`<br>`S5-07 disables Confirm Booking for a sold-out event`<br>`S5-07 disables Confirm Booking once the event has started`<br>`S5-07 steps the ticket count without leaving 1 to the seats available`<br>`S5-07 links a finished booking to the ticket stub`<br>`S5-07 states the cancellation policy in the booking modal`<br>`S5-07 labels a sold-out card's button Sold Out` | Book a ticket; try a sold-out event | [ ] |
| S5-08 | Ticket slips with info, locked total, ID and QR | `S5-08 formats rupees with Indian grouping and drops empty paise`<br>`S5-08 shows a ticket stub with event info, locked total, reference and QR`<br>`S5-08 keeps cancelled bookings apart, stamped and without a QR`<br>`S5-08 invites a booking when there is none`<br>`S5-08 counts confirmed and cancelled passes` | Scan the QR with a phone | [ ] |
| S5-09 | Cancel shown only when eligible | `S5-09 states the cancellation policy on My Bookings`<br>`S5-09 offers Cancel only while the event has not started`<br>`S5-09 cancels once confirmed, with the button disabled while it runs` | Cancel a booking; seats come back | [ ] |
| S5-10 | Admin CRUD and add seats | `S5-10 shows the Admin link to admins only`<br>`S5-10 keeps a normal user out of the admin page`<br>`S5-10 creates an event with a UTC start time and null for blank optional fields`<br>`S5-10 edits an event without ever sending seats_available`<br>`S5-10 adds seats through add-seats`<br>`S5-10 deletes an event only after inline confirmation`<br>`S5-10 summarises upcoming events, seats available and sold-out shows` | Create and edit in the modal, add seats, delete inline; hidden for users | [ ] |
| S5-11 | Server error messages shown | `S5-11 shows the server message for a duplicate event code and keeps the form`<br>`S5-11 shows why an event with bookings cannot be deleted, as plain text`<br>`S5-11 shows why a cancel was refused` | Create a duplicate event code | [ ] |
| S5-12 | Cold-start loading state | `S5-12 says the server is waking only after 1.5 seconds`<br>`S5-12 covers a slow log-in, the first request a visitor makes`<br>`S5-12 offers a retry when the server cannot be reached` | Throttle the network or stop the API | [ ] |
| S5-13 | Maroon poster-collage look, responsive | None (manual only) | Review every page: palette, typography, phone width | [ ] |
