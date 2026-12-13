# Master Verification Checklist

**Progress:** 79 requirements. Automated tests passing: 63. Waiting for a test (TBD): 0. Manual only: 16. Checked by hand: 0/79.

Only the project owner ticks the manual boxes, here and in the stage spec. Update this file when a stage completes.

Stage 7 verification notes are in section 7 of `stage-7-readme.md`.

| Stage | ID | Requirement | Automated Test Status | Manual Check |
|---|---|---|---|---|
| 1 | S1-01 | Health endpoint answers | Passing (1 named) | [ ] |
| 1 | S1-02 | Unsafe database URL rejected, never echoed | Passing (1 named) | [ ] |
| 1 | S1-03 | Settings errors hide secrets | Passing (1 named) | [ ] |
| 1 | S1-04 | Tests refuse a non-test database | Passing (2 named) | [ ] |
| 1 | S1-05 | Databases can be created from a fresh clone | None (manual only) | [ ] |
| 1 | S1-06 | `.env` is not tracked by git | None (manual only) | [ ] |
| 2 | S2-01 | Register creates a normal user | Passing (1 named) | [ ] |
| 2 | S2-02 | Password stored as a bcrypt hash | Passing (1 named) | [ ] |
| 2 | S2-03 | Registration cannot create an admin | Passing (1 named) | [ ] |
| 2 | S2-04 | Email unique, ignoring case and spaces | Passing (2 named) | [ ] |
| 2 | S2-05 | Input limits (name, email, password bytes) | Passing (2 named) | [ ] |
| 2 | S2-06 | 422 has a string `detail` without the password | Passing (1 named) | [ ] |
| 2 | S2-07 | Login returns token and role | Passing (1 named) | [ ] |
| 2 | S2-08 | Bad credentials give one 401 message | Passing (1 named) | [ ] |
| 2 | S2-09 | Unstorable characters are not a 500 | Passing (1 named) | [ ] |
| 2 | S2-10 | Only a valid token of an existing user is accepted | Passing (4 named) | [ ] |
| 2 | S2-11 | Admin routes follow the database role | Passing (2 named) | [ ] |
| 2 | S2-12 | `create_admin` makes admins safely | Passing (4 named) | [ ] |
| 3 | S3-01 | Admin creates an event, optional city and artist | Passing (2 named) | [ ] |
| 3 | S3-02 | Create is admin only | Passing (1 named) | [ ] |
| 3 | S3-03 | Invalid event data is 422 | Passing (1 named) | [ ] |
| 3 | S3-04 | Event code is unique on create | Passing (1 named) | [ ] |
| 3 | S3-05 | No events in the past | Passing (2 named) | [ ] |
| 3 | S3-06 | List is upcoming only, soonest first | Passing (1 named) | [ ] |
| 3 | S3-07 | List and search need a login | Passing (2 named) | [ ] |
| 3 | S3-08 | Text search by name, venue, city | Passing (3 named) | [ ] |
| 3 | S3-09 | Category filter, filters combine | Passing (2 named) | [ ] |
| 3 | S3-10 | Date and price ranges | Passing (4 named) | [ ] |
| 3 | S3-11 | Blank and unstorable filters handled | Passing (2 named) | [ ] |
| 3 | S3-12 | Admin partial update; code stays unique | Passing (2 named) | [ ] |
| 3 | S3-13 | Update guards: admin, missing, forbidden fields, started | Passing (4 named) | [ ] |
| 3 | S3-14 | Admin deletes an event | Passing (2 named) | [ ] |
| 3 | S3-15 | Event with bookings cannot be deleted | Passing (1 named) | [ ] |
| 3 | S3-16 | Admin adds seats, strict count | Passing (3 named) | [ ] |
| 3 | S3-17 | Add seats refused when started or too many | Passing (2 named) | [ ] |
| 3 | S3-18 | Concurrent delete never causes a 500 | Passing (2 named) | [ ] |
| 4 | S4-01 | Booking reduces seats and returns the booking | Passing (2 named) | [ ] |
| 4 | S4-02 | Booking needs a login | Passing (3 named) | [ ] |
| 4 | S4-03 | Invalid ticket values change nothing | Passing (1 named) | [ ] |
| 4 | S4-04 | Cannot book more than available | Passing (1 named) | [ ] |
| 4 | S4-05 | Started or missing event cannot be booked | Passing (2 named) | [ ] |
| 4 | S4-06 | Total above the column limit is refused | Passing (1 named) | [ ] |
| 4 | S4-07 | Concurrent booking never oversells | Passing (1 named) | [ ] |
| 4 | S4-08 | My bookings: own only, newest first, with event details | Passing (2 named) | [ ] |
| 4 | S4-09 | Total keeps its price after a price change | Passing (1 named) | [ ] |
| 4 | S4-10 | Cancel returns the seats | Passing (1 named) | [ ] |
| 4 | S4-11 | Only the owner can cancel | Passing (2 named) | [ ] |
| 4 | S4-12 | No double or late cancel | Passing (2 named) | [ ] |
| 4 | S4-13 | Concurrent double cancel refunds once | Passing (2 named) | [ ] |
| 4 | S4-14 | Returning seats cannot overflow the column | Passing (1 named) | [ ] |
| 4 | S4-15 | A burst of 100 requests does not exhaust the connection pool | Passing (1 named) | [ ] |
| 5 | S5-01 | Register and login | Passing (9 named) | [ ] |
| 5 | S5-02 | Auth wall and 401 redirect | Passing (4 named) | [ ] |
| 5 | S5-03 | TV wall hero of 3 to 4 events, Book Now and See More | Passing (9 named) | [ ] |
| 5 | S5-04 | Geolocation with manual city fallback | Passing (4 named) | [ ] |
| 5 | S5-05 | Search, city and category filtering | Passing (8 named) | [ ] |
| 5 | S5-06 | Event details and Artist spotlight | Passing (7 named) | [ ] |
| 5 | S5-07 | Book with validation; disabled when sold out or started | Passing (10 named) | [ ] |
| 5 | S5-08 | Ticket slips with info, locked total, ID and QR | Passing (5 named) | [ ] |
| 5 | S5-09 | Cancel shown only when eligible | Passing (3 named) | [ ] |
| 5 | S5-10 | Admin CRUD and add seats | Passing (7 named) | [ ] |
| 5 | S5-11 | Server error messages shown | Passing (3 named) | [ ] |
| 5 | S5-12 | Cold-start loading state | Passing (3 named) | [ ] |
| 5 | S5-13 | Maroon poster-collage look, responsive | None (manual only) | [ ] |
| 6 | S6-01 | CI is green | None (manual only) | [ ] |
| 6 | S6-02 | CORS allows the frontend, with or without a trailing slash | Passing (2 named) | [ ] |
| 6 | S6-03 | Database live on Neon | None (manual only) | [ ] |
| 6 | S6-04 | Backend live on Render | None (manual only) | [ ] |
| 6 | S6-05 | Frontend live on Vercel, deep links work | None (manual only) | [ ] |
| 6 | S6-06 | Demo admin works on the live site | None (manual only) | [ ] |
| 6 | S6-07 | Full flow works live | None (manual only) | [ ] |
| 6 | S6-08 | Neon URLs work and dropped connections are replaced | Passing (2 named) | [ ] |
| 7 | S7-01 | Setup works from a fresh clone | None (manual only) | [ ] |
| 7 | S7-02 | Live URLs and demo admin listed | None (manual only) | [ ] |
| 7 | S7-03 | Screenshots of the main screens | None (manual only) | [ ] |
| 7 | S7-04 | Test report included | None (manual only) | [ ] |
| 7 | S7-05 | "My AI Usage" section | None (manual only) | [ ] |
| 7 | S7-06 | All sessions in `prompts/` | None (manual only) | [ ] |
| 7 | S7-07 | Red-green history and co-author trailers | None (manual only) | [ ] |
