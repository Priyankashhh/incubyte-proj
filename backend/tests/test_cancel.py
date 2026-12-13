import pytest
from sqlalchemy import text

from app.database import engine
from tests.helpers import auth_headers, days_from_now, insert_booking, insert_event


@pytest.fixture
def user(client):
    return auth_headers(client)


def book(client, headers, event_id, tickets=1):
    url = f"/api/events/{event_id}/book"
    return client.post(url, json={"tickets": tickets}, headers=headers).json()


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def seats_of(client, headers):
    return client.get("/api/events", headers=headers).json()[0]["seats_available"]


def test_cancelling_returns_the_seats(client, user):
    event_id = insert_event(seats_available=10)
    booking = book(client, user, event_id, 3)

    response = cancel(client, user, booking["id"])

    assert response.status_code == 200
    cancelled = response.json()
    assert cancelled.pop("cancelled_at")
    assert cancelled == {**{k: v for k, v in booking.items() if k != "cancelled_at"},
                         "status": "cancelled"}
    assert seats_of(client, user) == 10


def test_cancelling_needs_a_login(client, user):
    booking = book(client, user, insert_event())

    assert cancel(client, {}, booking["id"]).status_code == 401


@pytest.mark.parametrize("role", ["user", "admin"])
def test_only_the_owner_can_cancel_a_booking(client, user, role):
    event_id = insert_event(seats_available=10)
    booking = book(client, user, event_id, 3)
    other = auth_headers(client, role, email="other@example.com")

    response = cancel(client, other, booking["id"])

    assert response.status_code == 403
    assert response.json() == {"detail": "You can only cancel your own bookings"}
    assert seats_of(client, user) == 7


@pytest.mark.parametrize(
    "booking_id, status", [(999999, 404), (99999999999999999999, 422)], ids=["unknown", "huge"]
)
def test_cancelling_a_missing_booking_is_refused(client, user, booking_id, status):
    assert cancel(client, user, booking_id).status_code == status


def test_a_booking_cannot_be_cancelled_twice(client, user):
    event_id = insert_event(seats_available=10)
    booking = book(client, user, event_id, 3)
    cancel(client, user, booking["id"])

    response = cancel(client, user, booking["id"])

    assert response.status_code == 400
    assert response.json() == {"detail": "Booking is already cancelled"}
    assert seats_of(client, user) == 10


def test_a_booking_cannot_be_cancelled_once_the_event_has_started(client, user):
    event_id = insert_event(starts_at=days_from_now(-1))
    insert_booking(event_id)
    booking_id = client.get("/api/bookings/me", headers=user).json()[0]["id"]

    response = cancel(client, user, booking_id)

    assert response.status_code == 400
    assert response.json() == {"detail": "Event has already started"}


def test_returning_seats_cannot_overflow_the_column(client, user):
    event_id = insert_event(seats_available=10)
    booking = book(client, user, event_id, 3)
    admin = auth_headers(client, "admin")
    with engine.begin() as connection:
        connection.execute(text("UPDATE events SET seats_available = :n"), {"n": 2**31 - 2})

    response = cancel(client, user, booking["id"])

    assert response.status_code == 400
    assert response.json() == {"detail": "Too many seats for one event"}
    assert seats_of(client, admin) == 2**31 - 2
    mine = client.get("/api/bookings/me", headers=user).json()
    assert mine[0]["status"] == "confirmed"
