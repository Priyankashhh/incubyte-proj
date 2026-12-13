# Stage 4: Bookings
> **Spec Status:** Written prior to implementation — Spec-Driven Development.

## 1. Overview & Goal (Why & What)
Users book tickets, see their bookings and cancel them. Seats are never oversold or refunded twice, and a booking's price never changes.

## 2. Dependencies & Scope
- Depends on: Stage 2 auth, Stage 3 events, the existing `Booking` model and table.
- Out of scope: payment, partial cancel, seat selection, admin view of all bookings, emails, pagination.

## 3. Functional Requirements & Interfaces
| Route | Auth | Success | Errors |
|---|---|---|---|
| `POST /api/events/{id}/book` `{"tickets": n}` | login (admins too) | 201 booking | 400, 401, 404, 422 |
| `GET /api/bookings/me` | login | 200 list, newest first | 401 |
| `POST /api/bookings/{id}/cancel` | booking owner | 200 booking | 400, 401, 403, 404, 422 |

- Booking response: `{id, tickets, total_price, status, booked_at, cancelled_at, event: {id, code, name, venue, starts_at}}`.
- Data: `bookings(id, user_id, event_id RESTRICT, tickets >= 1, total_price Numeric(10,2), status confirmed/cancelled, booked_at, cancelled_at)`.
- Files (new): `app/api/bookings.py`, `app/schemas/bookings.py`, `app/services/booking_service.py`, `app/repositories/booking_repository.py`, `tests/{test_bookings,test_cancel,test_concurrency}.py`.
- Files (changed): `app/api/events.py` (book route), `app/api/deps.py` (shared id type), `app/services/event_service.py` (shared event guards and seat return), `app/schemas/events.py` (shared count type), `app/errors.py`, `app/main.py`, `app/models.py` (booking to event relationship), `tests/helpers.py`.

## 4. Constraints & Implementation Rules
- `tickets`: strict integer, 1 to 1,000,000; rejected before any database work.
- **Lock order: event row first, then booking row.**
  - Book: lock event, check not started and enough seats, decrement, insert, commit once.
  - Cancel: read `event_id` unlocked, lock event, lock and re-read booking, check owner, status and start, mark cancelled, return seats, commit once.
- `total_price` = price at booking time x tickets, stored as `Decimal`.
- The user comes from the token, never from the request body.
- One query for "my bookings" including events (no N+1).

## 5. Edge Cases
| Case | Response |
|---|---|
| `tickets` 0, -1, 2.5, "2", true, null, missing | 422, seats unchanged |
| More than available, or sold out | 400 "Not enough seats available" |
| Event started | 400 "Event has already started" |
| Unknown event or booking | 404 |
| Total above 99,999,999.99 (column limit) | 400, not 500 |
| 10 users race for the last seats | only the available number succeed, seats never below 0 |
| Cancel someone else's booking (admin too) | 403 |
| Cancel twice | 400 "Booking is already cancelled" |
| Simultaneous double cancel | one 200, one 400, seats returned once |
| Cancel after the event started | 400 |
| Returning seats would pass 2^31-1 | 400, booking stays confirmed |
| 100 requests at once | all served; reads close their session so no request holds a connection while queued |

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S4-01 | Booking reduces seats and returns the booking | `tests/test_bookings.py::test_booking_takes_seats_and_returns_the_booking`<br>`tests/test_bookings.py::test_the_last_seats_can_be_booked` | Book 2 in `/docs`: 201, event has 2 fewer seats | [ ] |
| S4-02 | Booking needs a login | `tests/test_bookings.py::test_booking_needs_a_login`<br>`tests/test_bookings.py::test_my_bookings_need_a_login`<br>`tests/test_cancel.py::test_cancelling_needs_a_login` | Book without a token: 401 | [ ] |
| S4-03 | Invalid ticket values change nothing | `tests/test_bookings.py::test_an_invalid_ticket_count_is_a_422_and_changes_nothing` | Send `0`, `2.5`, `"2"`, `true`: 422 | [ ] |
| S4-04 | Cannot book more than available | `tests/test_bookings.py::test_booking_more_than_is_available_is_refused` | Book seats + 1: 400 | [ ] |
| S4-05 | Started or missing event cannot be booked | `tests/test_bookings.py::test_a_started_event_cannot_be_booked`<br>`tests/test_bookings.py::test_booking_a_missing_event_is_refused` | Book id 999999: 404 | [ ] |
| S4-06 | Total above the column limit is refused | `tests/test_bookings.py::test_a_total_too_large_to_store_is_refused` | Price 99999999, book 2: 400 | [ ] |
| S4-07 | Concurrent booking never oversells | `tests/test_concurrency.py::test_the_last_seats_are_never_oversold` | Rely on the test (real DB, `threading.Barrier`) | [ ] |
| S4-08 | My bookings: own only, newest first, with event details | `tests/test_bookings.py::test_my_bookings_are_mine_newest_first_with_event_details`<br>`tests/test_bookings.py::test_my_bookings_are_read_in_one_query` | Book twice, call `/bookings/me` as two users | [ ] |
| S4-09 | Total keeps its price after a price change | `tests/test_bookings.py::test_the_total_keeps_its_price_after_a_price_change` | Book, change the price, list again | [ ] |
| S4-10 | Cancel returns the seats | `tests/test_cancel.py::test_cancelling_returns_the_seats` | Cancel: status `cancelled`, seats restored | [ ] |
| S4-11 | Only the owner can cancel | `tests/test_cancel.py::test_only_the_owner_can_cancel_a_booking`<br>`tests/test_cancel.py::test_cancelling_a_missing_booking_is_refused` | Cancel with another user's token: 403 | [ ] |
| S4-12 | No double or late cancel | `tests/test_cancel.py::test_a_booking_cannot_be_cancelled_twice`<br>`tests/test_cancel.py::test_a_booking_cannot_be_cancelled_once_the_event_has_started` | Cancel the same booking twice: 400 | [ ] |
| S4-13 | Concurrent double cancel refunds once | `tests/test_concurrency.py::test_a_booking_cancelled_by_many_requests_is_refunded_once`<br>`tests/test_concurrency.py::test_cancelling_locks_the_event_before_the_booking` | Rely on the test | [ ] |
| S4-14 | Returning seats cannot overflow the column | `tests/test_cancel.py::test_returning_seats_cannot_overflow_the_column` | Rely on the test | [ ] |
| S4-15 | A burst of 100 requests does not exhaust the connection pool | `tests/test_concurrency.py::test_a_burst_of_requests_is_served_without_running_out_of_connections` | Rely on the test | [ ] |
