import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime

import pytest
from sqlalchemy import event as sqlalchemy_event
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import engine
from tests.helpers import (
    auth_headers,
    days_from_now,
    event_body,
    insert_booking,
    insert_event,
)


@pytest.fixture
def admin(client):
    return auth_headers(client, "admin")


def create(client, headers, **overrides):
    return client.post("/api/events", json=event_body(**overrides), headers=headers)


@pytest.mark.parametrize(
    "extras",
    [{}, {"city": "Pune", "artist_name": "The Strings", "artist_bio": "A four-piece band."}],
    ids=["required-only", "with-city-and-artist"],
)
def test_an_admin_creates_an_event(client, admin, extras):
    body = event_body(price=499, **extras)

    response = client.post("/api/events", json=body, headers=admin)

    assert response.status_code == 201
    created = response.json()
    assert created.pop("id") >= 1
    assert datetime.fromisoformat(created.pop("starts_at")) == datetime.fromisoformat(
        body.pop("starts_at")
    )
    assert created == {
        "city": None,
        "artist_name": None,
        "artist_bio": None,
        **body,
        "price": "499.00",
    }


@pytest.mark.parametrize("role, status", [(None, 401), ("user", 403)], ids=["anonymous", "user"])
def test_only_an_admin_can_create_events(client, role, status):
    headers = auth_headers(client, role) if role else {}

    assert create(client, headers).status_code == status


@pytest.mark.parametrize(
    "bad",
    [
        {"code": "  "},
        {"code": "x" * 51},
        {"name": ""},
        {"venue": "Ha\x00ll"},
        {"category": "party"},
        {"starts_at": "2099-01-01T10:00:00"},
        {"starts_at": "9999-12-31T23:00:00-05:00"},
        {"price": "-1"},
        {"price": "1.999"},
        {"price": "100000000.00"},
        {"price": "NaN"},
        {"seats_available": -1},
        {"seats_available": 2.5},
        {"seats_available": "2"},
        {"seats_available": True},
        {"seats_available": 3_000_000_000},
        {"city": " "},
        {"artist_name": "x" * 101},
        {"artist_bio": "x" * 2001},
    ],
    ids=lambda bad: "-".join(f"{k}={v!r}"[:30] for k, v in bad.items()),
)
def test_invalid_event_data_is_a_422(client, admin, bad):
    response = create(client, admin, **bad)

    assert response.status_code == 422
    assert response.json()["detail"].startswith(next(iter(bad)))


def test_a_duplicate_event_code_is_a_409(client, admin):
    create(client, admin)

    response = create(client, admin, name="Another night")

    assert response.status_code == 409
    assert response.json() == {"detail": "Event code is already in use"}


def test_an_event_cannot_be_created_in_the_past(client, admin):
    response = create(client, admin, starts_at=days_from_now(-1))

    assert response.status_code == 400
    assert response.json() == {"detail": "Event start time must be in the future"}


def test_the_list_shows_upcoming_events_soonest_first(client):
    insert_event(code="LATER", starts_at=days_from_now(30))
    insert_event(code="PAST", starts_at=days_from_now(-1))
    insert_event(code="SOON", starts_at=days_from_now(1), city="Pune")

    response = client.get("/api/events", headers=auth_headers(client))

    assert response.status_code == 200
    assert [event["code"] for event in response.json()] == ["SOON", "LATER"]
    assert response.json()[0]["city"] == "Pune"


def test_listing_events_needs_a_login(client):
    assert client.get("/api/events").status_code == 401


def update(client, headers, event_id, **changes):
    return client.put(f"/api/events/{event_id}", json=changes, headers=headers)


def test_an_admin_updates_only_the_fields_sent(client, admin):
    event = create(client, admin, city="Pune", artist_name="The Strings").json()

    response = update(client, admin, event["id"], name="Rock Day", price=250, city=None)

    assert response.status_code == 200
    assert response.json() == {**event, "name": "Rock Day", "price": "250.00", "city": None}


@pytest.mark.parametrize(
    "event_id, status", [(999, 404), (99999999999999999999, 422)], ids=["unknown", "huge"]
)
def test_updating_a_missing_event_is_refused(client, admin, event_id, status):
    assert update(client, admin, event_id, name="Rock Day").status_code == status


@pytest.mark.parametrize("role, status", [(None, 401), ("user", 403)], ids=["anonymous", "user"])
def test_only_an_admin_can_update_events(client, role, status):
    event_id = insert_event()
    headers = auth_headers(client, role) if role else {}

    assert update(client, headers, event_id, name="Mine now").status_code == status


@pytest.mark.parametrize(
    "changes",
    [{"seats_available": 5}, {"id": 7}, {"surprise": "x"}, {"name": None}, {"price": "-1"}],
    ids=["seats", "id", "unknown", "null-name", "negative-price"],
)
def test_an_update_with_a_forbidden_or_invalid_field_is_a_422(client, admin, changes):
    event = create(client, admin).json()

    response = update(client, admin, event["id"], **changes)

    assert response.status_code == 422
    assert client.get("/api/events", headers=admin).json() == [event]


def test_an_update_cannot_take_another_events_code(client, admin):
    create(client, admin)
    other = create(client, admin, code="JAZZ-1").json()

    assert update(client, admin, other["id"], code="JAZZ-1").status_code == 200
    response = update(client, admin, other["id"], code="ROCK-1")

    assert response.status_code == 409
    assert response.json() == {"detail": "Event code is already in use"}


def test_a_started_event_cannot_be_edited(client, admin):
    event_id = insert_event(starts_at=days_from_now(-1))

    response = update(client, admin, event_id, starts_at=days_from_now(5))

    assert response.status_code == 400
    assert response.json() == {"detail": "Event has already started"}


def test_an_event_cannot_be_moved_into_the_past(client, admin):
    event = create(client, admin).json()

    response = update(client, admin, event["id"], starts_at=days_from_now(-1))

    assert response.status_code == 400
    assert response.json() == {"detail": "Event start time must be in the future"}


def delete(client, headers, event_id):
    return client.delete(f"/api/events/{event_id}", headers=headers)


def test_an_admin_deletes_an_event(client, admin):
    event = create(client, admin).json()

    assert delete(client, admin, event["id"]).status_code == 204
    assert client.get("/api/events", headers=admin).json() == []
    assert delete(client, admin, event["id"]).status_code == 404


@pytest.mark.parametrize("role, status", [(None, 401), ("user", 403)], ids=["anonymous", "user"])
def test_only_an_admin_can_delete_events(client, role, status):
    event_id = insert_event()
    headers = auth_headers(client, role) if role else {}

    assert delete(client, headers, event_id).status_code == status


@pytest.mark.parametrize("booking_status", ["confirmed", "cancelled"])
def test_an_event_with_bookings_cannot_be_deleted(client, admin, booking_status):
    event_id = insert_event()
    insert_booking(event_id, status=booking_status)

    response = delete(client, admin, event_id)

    assert response.status_code == 409
    assert response.json() == {"detail": "Event has bookings and cannot be deleted"}


def add_seats(client, headers, event_id, seats):
    url = f"/api/events/{event_id}/add-seats"
    return client.post(url, json={"seats": seats}, headers=headers)


def test_an_admin_adds_seats(client, admin):
    event = create(client, admin, seats_available=10).json()

    response = add_seats(client, admin, event["id"], 5)

    assert response.status_code == 200
    assert response.json() == {**event, "seats_available": 15}
    assert add_seats(client, admin, 999999, 5).status_code == 404


@pytest.mark.parametrize(
    "seats",
    [0, -1, 2.5, "2", True, None, 3_000_000_000],
    ids=["zero", "negative", "fraction", "string", "bool", "null", "huge"],
)
def test_an_invalid_seat_count_is_a_422_and_changes_nothing(client, admin, seats):
    event = create(client, admin).json()

    assert add_seats(client, admin, event["id"], seats).status_code == 422
    assert client.get("/api/events", headers=admin).json() == [event]


def test_seats_cannot_be_added_to_a_started_event(client, admin):
    event_id = insert_event(starts_at=days_from_now(-1))

    response = add_seats(client, admin, event_id, 5)

    assert response.status_code == 400
    assert response.json() == {"detail": "Event has already started"}


@pytest.mark.parametrize("role, status", [(None, 401), ("user", 403)], ids=["anonymous", "user"])
def test_only_an_admin_can_add_seats(client, role, status):
    event_id = insert_event()
    headers = auth_headers(client, role) if role else {}

    assert add_seats(client, headers, event_id, 5).status_code == status


def wait_until_a_query_is_blocked():
    query = text("SELECT count(*) FROM pg_locks WHERE NOT granted")
    for _ in range(100):
        with engine.connect() as connection:
            if connection.execute(query).scalar_one():
                return
        time.sleep(0.05)
    pytest.fail("the request never waited for the row lock")


def test_updating_an_event_while_it_is_being_deleted_is_a_404(client, admin):
    event_id = insert_event()

    with ThreadPoolExecutor() as pool:
        with engine.begin() as deleting:
            deleting.execute(text("DELETE FROM events"))
            request = pool.submit(update, client, admin, event_id, name="Too late")
            wait_until_a_query_is_blocked()
        response = request.result()

    assert response.status_code == 404


@pytest.mark.parametrize(
    "send",
    [
        lambda client, admin, event_id: update(client, admin, event_id, name="Rock Day"),
        lambda client, admin, event_id: add_seats(client, admin, event_id, 5),
    ],
    ids=["update", "add-seats"],
)
def test_a_delete_right_after_a_change_is_saved_does_not_break_the_response(client, admin, send):
    event_id = insert_event()

    def delete_the_row(session):
        with engine.begin() as connection:
            connection.execute(text("DELETE FROM events"))

    sqlalchemy_event.listen(Session, "after_commit", delete_the_row, once=True)

    assert send(client, admin, event_id).status_code == 200


def test_seats_cannot_exceed_what_the_column_can_hold(client, admin):
    event_id = insert_event(seats_available=2**31 - 3)

    response = add_seats(client, admin, event_id, 5)

    assert response.status_code == 400
    assert response.json() == {"detail": "Too many seats for one event"}


def test_an_event_priced_zero_with_a_huge_exponent_is_free(client, admin):
    response = create(client, admin, price="0E-1000000")

    assert response.status_code == 201
    assert response.json()["price"] == "0.00"
