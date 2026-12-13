# Stage 5: Frontend
> **Spec Status:** Written prior to implementation — Spec-Driven Development.

## 1. Overview & Goal (Why & What)
A React + Tailwind single-page app with a bold editorial print-ticket look, covering every user and admin action.

## 2. Dependencies & Scope
- Depends on: Stages 2 to 4 endpoints. No backend changes planned.
- Packages (approved 2026-12-13; `vite` and `@vitejs/plugin-react` added as the scaffold): `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tailwindcss/vite`, `qrcode.react`; dev `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`.
- Out of scope: payment, QR scanning or verification, maps, third-party geocoding, TypeScript, public browsing without login.

## 3. Functional Requirements & Interfaces
| Route | Access | Content |
|---|---|---|
| `/login`, `/register` | public | Forms in the ticket theme |
| `/` | logged in | Hero and scroll-down sections |
| `/bookings` | logged in | Ticket slips |
| `/admin` | admin | Create, edit, delete, add seats |

- **Hero:** full screen, 3 to 4 tactile ticket cards (next upcoming events) with event name, Book and See More.
- **Sections:** location (`navigator.geolocation` plus manual city fallback), city and category filters, event list with search, deeper event details (venue, date, price, seats), Artist spotlight (`artist_name`, `artist_bio`).
- **Booking:** ticket count and total preview; disabled when sold out or started.
- **My Bookings:** confirmed bookings as printed ticket slips with event info, locked total, booking ID, QR code, and Cancel only while the event has not started. Cancelled ones are listed separately.
- **Cold start:** a visible "waking the server" state when a request is slow.
- Files: `frontend/src/{api,auth,pages,components,lib}`.

## 4. Constraints & Implementation Rules
- Palette: crimson red, warm off-white paper, ink black. No neon, no purple, no dark gradients.
- Auth wall stays: visitors are sent to `/login`. A 401 (except on login) clears the session and redirects. The UI role check is cosmetic; the server enforces it.
- Money via `toFixed(2)`; dates shown in local time, sent as ISO UTC.
- QR encodes only the booking reference, no personal data.
- Show server `detail` messages; no `dangerouslySetInnerHTML`.
- Responsive, keyboard usable, labelled inputs, readable contrast.
- Proposed: coordinates are matched to the nearest city from a small built-in list, so no location leaves the browser.

## 4a. Clarifications (locked before the feature branch)

**Visual tokens**
| Token | Value |
|---|---|
| Crimson | `#D41919` |
| Deep oxblood | `#8E1116` |
| Warm off-white paper | `#F4EFE6` |
| Ink black | `#121110` |

**Fonts** (Google Fonts, `display=swap`)
- Display, condensed uppercase: `Anton`, fallback `Impact, "Arial Narrow", sans-serif`.
- Ticket codes, dates, prices, stub metadata: `Space Mono`, fallback `ui-monospace, "Courier New", monospace`.
- Body and forms: `DM Sans`, fallback `system-ui, sans-serif`.

**Ticket motifs**
- Scalloped or serrated ticket edges and vertical dashed tear-lines.
- Angled red rubber-stamp badges: `SOLD OUT`, `CANCELLED`, `STARTED`.
- Inverted black rectangular labels in event details: `DATE`, `VENUE`, `CITY`, `CATEGORY`, `PRICE`, `SEATS`.
- Artist Spotlight as a postage-stamp framed card, hidden when no event has artist information.
- Visual references are in `reference_designs/` (local only, not committed). They set the mood; no artwork is copied.

**Backend contract**
- `PUT /api/events/{id}` rejects `seats_available` with 422 (`extra="forbid"`). The admin edit form has no seats field; top-ups go only through `POST /api/events/{id}/add-seats`.
- Blank optional fields (`city`, `artist_name`, `artist_bio`) are sent as `null`.
- `VITE_API_BASE_URL`, default `http://127.0.0.1:8000`, trailing slash stripped; `frontend/.env.example` is committed.
- The dev server runs on `http://localhost:5173`, the origin `CORS_ORIGINS` allows.
- QR payload (`QRCodeSVG`): `TKT-<event.code>-<booking.id padded to 6 digits>`, no personal data.
- `starts_at` is shown in local time. Admin `datetime-local` values are sent as ISO UTC. Search `date_from` and `date_to` are sent as `YYYY-MM-DD` (the server reads them as UTC days).

**Behaviour**
- "Waking up the box office server..." appears when the first load of a page takes more than 1.5 s.
- A detected position more than 100 km from every listed city counts as "too far".

## 5. Edge Cases
- Location denied, unsupported or far from every city: manual city picker.
- No events, or none for a filter: an empty state, not a blank page.
- Fewer than 3 events: hero shows what exists.
- Seats taken between viewing and booking: show the 400 message and refresh.
- No artist data: the spotlight hides.
- Double click on Book or Cancel: button disabled while the request runs.
- Server unreachable: error with retry.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S5-01 | Register and login in the ticket theme | `S5-01 logs in and stores the session`<br>`S5-01 shows the server message for a wrong password`<br>`S5-01 registers, logs in and opens the events page` | Register, log in, try a wrong password | [ ] |
| S5-02 | Auth wall and 401 redirect | `S5-02 sends a logged-out visitor to the login page`<br>`S5-02 clears the session and returns to login when the API answers 401`<br>`S5-02 logs out from the masthead` | Open `/` logged out; corrupt the stored token | [ ] |
| S5-03 | Hero with 3 to 4 ticket cards, Book and See More | `S5-03 shows ticket cards for the next four upcoming events`<br>`S5-03 shows only the events that exist`<br>`S5-03 stamps sold-out and started events and disables Book`<br>`S5-03 says 1 seat, not 1 seats, for the last one` | Check on desktop and phone widths | [ ] |
| S5-04 | Geolocation with manual city fallback | `S5-04 matches the location to the nearest listed city without sending it anywhere`<br>`S5-04 falls back to the city picker when location is denied`<br>`S5-04 falls back when location is unsupported or far from every listed city` | Allow, then deny, the location prompt | [ ] |
| S5-05 | Search, city and category filtering | `S5-05 lists every upcoming event before any filter`<br>`S5-05 sends only the filled filters to the search endpoint`<br>`S5-05 shows an empty state, and clearing the filters brings events back` | Combine filters, then clear them | [ ] |
| S5-06 | Event details and Artist spotlight | `S5-06 See more opens the event details under labelled facts`<br>`S5-06 closing the details returns focus to the button that opened them`<br>`S5-06 clicking the card itself opens the details`<br>`S5-06 spotlights each artist once with their bio`<br>`S5-06 hides the spotlight when no event has artist information` | Press See More on an event with and without artist | [ ] |
| S5-07 | Book with validation; disabled when sold out or started | `S5-07 previews the total and books the chosen number of tickets`<br>`S5-07 refuses a ticket count outside 1 to the seats available`<br>`S5-07 disables the button while the booking is being made`<br>`S5-07 shows the server's 400 and refreshes the seats`<br>`S5-07 offers no booking form for a sold-out event` | Book a ticket; try a sold-out event | [ ] |
| S5-08 | Ticket slips with info, locked total, ID and QR | `S5-08 shows a ticket stub with event info, locked total, reference and QR`<br>`S5-08 keeps cancelled bookings apart, stamped and without a QR`<br>`S5-08 invites a booking when there is none` | Scan the QR with a phone | [ ] |
| S5-09 | Cancel shown only when eligible | `S5-09 offers Cancel only while the event has not started`<br>`S5-09 cancels once confirmed, with the button disabled while it runs` | Cancel a booking; seats come back | [ ] |
| S5-10 | Admin CRUD and add seats | `S5-10 keeps a normal user out of the admin page`<br>`S5-10 creates an event with a UTC start time and null for blank optional fields`<br>`S5-10 edits an event without ever sending seats_available`<br>`S5-10 adds seats through add-seats`<br>`S5-10 deletes an event only once confirmed`<br>`S5-10 shows the Admin link to admins only` | Create, edit, add seats, delete; hidden for users | [ ] |
| S5-11 | Server error messages shown | `S5-11 shows the server message for a duplicate event code and keeps the form`<br>`S5-11 shows why an event with bookings cannot be deleted, as plain text`<br>`S5-11 shows why a cancel was refused` | Create a duplicate event code | [ ] |
| S5-12 | Cold-start loading state | `S5-12 says the server is waking only after 1.5 seconds`<br>`S5-12 covers a slow log-in, the first request a visitor makes`<br>`S5-12 offers a retry when the server cannot be reached` | Throttle the network or stop the API | [ ] |
| S5-13 | Editorial print-ticket look, responsive | None (manual only) | Review every page: palette, typography, phone width | [ ] |
