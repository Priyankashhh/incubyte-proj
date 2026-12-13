# Stage 3: Events
> **Spec Status:** Documented retroactively after implementation and verified against existing tests.

## 1. Overview & Goal (Why & What)
Admins manage events and seats; logged-in users browse and search upcoming events.

## 2. Dependencies & Scope
- Depends on: Stage 2 auth; `events` table; `bookings` table (model only, for the delete rule).
- Out of scope: booking endpoints, `GET /events/{id}`, pagination, images, listing past events.

## 3. Functional Requirements & Interfaces
| Route | Auth | Success | Errors |
|---|---|---|---|
| `GET /api/events` | login | 200 | 401 |
| `GET /api/events/search` | login | 200 | 401, 422 |
| `POST /api/events` | admin | 201 | 400, 401, 403, 409, 422 |
| `PUT /api/events/{id}` | admin | 200 | 400, 401, 403, 404, 409, 422 |
| `DELETE /api/events/{id}` | admin | 204 | 401, 403, 404, 409 |
| `POST /api/events/{id}/add-seats` | admin | 200 | 400, 401, 403, 404, 422 |

- Data: `events(id, code unique, name, venue, category, starts_at, price Numeric(10,2), seats_available, city?, artist_name?, artist_bio?, created_at)`.
- Search params: `name, venue, city, category, date_from, date_to, min_price, max_price`.
- Files: `app/api/events.py`, `app/schemas/events.py`, `app/services/event_service.py`, `app/repositories/event_repository.py`, `app/models.py`.

## 4. Constraints & Implementation Rules
- Category: concert, conference, sports, theatre, other. `starts_at` needs a timezone and year 9000 or earlier.
- Seats are strict integers: 0 to 1,000,000 on create, 1 to 1,000,000 on add; column cap 2^31-1.
- PUT is partial, `extra="forbid"`; seats change only through add-seats.
- Update and add-seats lock the event row (`FOR UPDATE`); seats are added inside the database.
- Unique code and delete-with-bookings are enforced by database constraints.
- Lists show upcoming events only, soonest first. Filters combine with AND; text is partial and case-insensitive (category exact); dates are whole UTC days; price bounds inclusive; blanks ignored.

## 5. Edge Cases
- Create or move into the past: 400. Edit or add seats once started: 400.
- Any booking, even cancelled: delete is 409.
- Update while another request deletes: 404.
- `%` and `_` in a search are ordinary characters; NUL is 422.

## 6. Acceptance Criteria & Verification Checklist
| ID | Requirement | Automated Test (exact name) | Manual Verification Step | Checked by Hand |
|---|---|---|---|---|
| S3-01 | Admin creates an event, optional city and artist | `tests/test_events.py::test_an_admin_creates_an_event`<br>`tests/test_events.py::test_an_event_priced_zero_with_a_huge_exponent_is_free` | Create one in `/docs`: 201, price shows 2 decimals | [ ] |
| S3-02 | Create is admin only | `tests/test_events.py::test_only_an_admin_can_create_events` | Try with a user token: 403 | [ ] |
| S3-03 | Invalid event data is 422 | `tests/test_events.py::test_invalid_event_data_is_a_422` | Send price `-1`, seats `2.5`: 422 | [ ] |
| S3-04 | Event code is unique on create | `tests/test_events.py::test_a_duplicate_event_code_is_a_409` | Create the same code twice: 409 | [ ] |
| S3-05 | No events in the past | `tests/test_events.py::test_an_event_cannot_be_created_in_the_past`<br>`tests/test_events.py::test_an_event_cannot_be_moved_into_the_past` | Create with yesterday's date: 400 | [ ] |
| S3-06 | List is upcoming only, soonest first | `tests/test_events.py::test_the_list_shows_upcoming_events_soonest_first` | Create two events, check the order | [ ] |
| S3-07 | List and search need a login | `tests/test_events.py::test_listing_events_needs_a_login`<br>`tests/test_search.py::test_search_needs_a_login` | Call both without a token: 401 | [ ] |
| S3-08 | Text search by name, venue, city | `tests/test_search.py::test_name_matches_part_of_it_ignoring_case_among_upcoming_events`<br>`tests/test_search.py::test_venue_matches_part_of_it_ignoring_case`<br>`tests/test_search.py::test_city_matches_part_of_it_ignoring_case` | Search part of a name in another case | [ ] |
| S3-09 | Category filter, filters combine | `tests/test_search.py::test_category_matches_exactly_and_filters_combine`<br>`tests/test_search.py::test_an_unknown_category_is_a_422` | Combine category and venue | [ ] |
| S3-10 | Date and price ranges | `tests/test_search.py::test_the_date_range_covers_whole_days`<br>`tests/test_search.py::test_the_price_range_includes_both_ends`<br>`tests/test_search.py::test_a_negative_price_filter_is_a_422`<br>`tests/test_search.py::test_a_zero_price_with_a_huge_exponent_is_just_zero` | Use the same day for `date_from` and `date_to` | [ ] |
| S3-11 | Blank and unstorable filters handled | `tests/test_search.py::test_blank_filters_are_ignored`<br>`tests/test_search.py::test_unstorable_characters_in_a_search_are_a_422` | Search with `name=` empty: all upcoming | [ ] |
| S3-12 | Admin partial update; code stays unique | `tests/test_events.py::test_an_admin_updates_only_the_fields_sent`<br>`tests/test_events.py::test_an_update_cannot_take_another_events_code` | Change only the name; then reuse another code: 409 | [ ] |
| S3-13 | Update guards: admin, missing, forbidden fields, started | `tests/test_events.py::test_only_an_admin_can_update_events`<br>`tests/test_events.py::test_updating_a_missing_event_is_refused`<br>`tests/test_events.py::test_an_update_with_a_forbidden_or_invalid_field_is_a_422`<br>`tests/test_events.py::test_a_started_event_cannot_be_edited` | PUT `seats_available`: 422; id 999999: 404 | [ ] |
| S3-14 | Admin deletes an event | `tests/test_events.py::test_an_admin_deletes_an_event`<br>`tests/test_events.py::test_only_an_admin_can_delete_events` | Delete twice: 204 then 404 | [ ] |
| S3-15 | Event with bookings cannot be deleted | `tests/test_events.py::test_an_event_with_bookings_cannot_be_deleted` | After Stage 4: book, then delete: 409 | [ ] |
| S3-16 | Admin adds seats, strict count | `tests/test_events.py::test_an_admin_adds_seats`<br>`tests/test_events.py::test_an_invalid_seat_count_is_a_422_and_changes_nothing`<br>`tests/test_events.py::test_only_an_admin_can_add_seats` | Add 5: count rises by 5; add 0: 422 | [ ] |
| S3-17 | Add seats refused when started or too many | `tests/test_events.py::test_seats_cannot_be_added_to_a_started_event`<br>`tests/test_events.py::test_seats_cannot_exceed_what_the_column_can_hold` | Hard to do by hand: rely on the tests | [ ] |
| S3-18 | Concurrent delete never causes a 500 | `tests/test_events.py::test_updating_an_event_while_it_is_being_deleted_is_a_404`<br>`tests/test_events.py::test_a_delete_right_after_a_change_is_saved_does_not_break_the_response` | Not reproducible by hand: rely on the tests | [ ] |
