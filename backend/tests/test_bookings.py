import pytest

from tests.helpers import auth_headers, event_body, insert_event


@pytest.fixture
def user(client):
    return auth_headers(client)


def book(client, headers, event_id, tickets=1):
    url = f"/api/events/{event_id}/book"
    return client.post(url, json={"tickets": tickets}, headers=headers)


def seats_of(client, headers):
    return client.get("/api/events", headers=headers).json()[0]["seats_available"]


def test_booking_takes_seats_and_returns_the_booking(client, user):
    event_id = insert_event(seats_available=10)

    response = book(client, user, event_id, 2)

    assert response.status_code == 201
    booking = response.json()
    assert booking.pop("id") >= 1
    assert booking.pop("booked_at")
    assert booking["event"].pop("starts_at")
    expected = event_body()
    assert booking == {
        "tickets": 2,
        "total_price": "998.00",
        "status": "confirmed",
        "cancelled_at": None,
        "event": {"id": event_id, **{key: expected[key] for key in ("code", "name", "venue")}},
    }
    assert seats_of(client, user) == 8


def test_booking_needs_a_login(client):
    assert book(client, {}, insert_event()).status_code == 401
