import pytest
from sqlalchemy import event as sqlalchemy_event
from sqlalchemy import func, select

from app.database import SessionLocal, engine
from app.models import Booking
from tests.helpers import auth_headers, days_from_now, event_body, insert_event


@pytest.fixture
def user(client):
    return auth_headers(client)


def book(client, headers, event_id, tickets=1):
    url = f"/api/events/{event_id}/book"
    return client.post(url, json={"tickets": tickets}, headers=headers)


def seats_of(client, headers):
    return client.get("/api/events", headers=headers).json()[0]["seats_available"]


def count_bookings():
    with SessionLocal() as session:
        return session.scalar(select(func.count(Booking.id)))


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


@pytest.mark.parametrize(
    "body",
    [{"tickets": bad} for bad in (0, -1, 2.5, "2", True, None, 3_000_000_000)] + [{}],
    ids=["zero", "negative", "fraction", "string", "bool", "null", "huge", "missing"],
)
def test_an_invalid_ticket_count_is_a_422_and_changes_nothing(client, user, body):
    event_id = insert_event(seats_available=10)

    response = client.post(f"/api/events/{event_id}/book", json=body, headers=user)

    assert response.status_code == 422
    assert seats_of(client, user) == 10
    assert count_bookings() == 0


@pytest.mark.parametrize("available, asked", [(0, 1), (3, 4)], ids=["sold-out", "too-many"])
def test_booking_more_than_is_available_is_refused(client, user, available, asked):
    event_id = insert_event(seats_available=available)

    response = book(client, user, event_id, asked)

    assert response.status_code == 400
    assert response.json() == {"detail": "Not enough seats available"}
    assert seats_of(client, user) == available
    assert count_bookings() == 0


def test_the_last_seats_can_be_booked(client, user):
    event_id = insert_event(seats_available=3)

    assert book(client, user, event_id, 3).status_code == 201
    assert seats_of(client, user) == 0


@pytest.mark.parametrize(
    "event_id, status", [(999999, 404), (99999999999999999999, 422)], ids=["unknown", "huge"]
)
def test_booking_a_missing_event_is_refused(client, user, event_id, status):
    assert book(client, user, event_id).status_code == status


def test_a_started_event_cannot_be_booked(client, user):
    event_id = insert_event(starts_at=days_from_now(-1))

    response = book(client, user, event_id)

    assert response.status_code == 400
    assert response.json() == {"detail": "Event has already started"}
    assert count_bookings() == 0


def test_a_total_too_large_to_store_is_refused(client, user):
    event_id = insert_event(price="99999999.99", seats_available=10)

    response = book(client, user, event_id, 2)

    assert response.status_code == 400
    assert response.json() == {"detail": "Booking total is too large"}
    assert seats_of(client, user) == 10
    assert count_bookings() == 0


def my_bookings(client, headers):
    return client.get("/api/bookings/me", headers=headers)


def test_my_bookings_are_mine_newest_first_with_event_details(client, user):
    other = auth_headers(client, email="other@example.com")
    first = book(client, user, insert_event(code="A"), 1).json()
    second = book(client, user, insert_event(code="B"), 2).json()
    book(client, other, insert_event(code="C"))

    response = my_bookings(client, user)

    assert response.status_code == 200
    assert response.json() == [second, first]
    assert [booking["event"]["code"] for booking in response.json()] == ["B", "A"]


def test_my_bookings_need_a_login(client):
    assert my_bookings(client, {}).status_code == 401


def test_my_bookings_are_read_in_one_query(client, user):
    for code in ("A", "B", "C"):
        book(client, user, insert_event(code=code))
    statements = []

    def record(conn, cursor, statement, *args):
        statements.append(statement)

    sqlalchemy_event.listen(engine, "before_cursor_execute", record)
    try:
        my_bookings(client, user)
    finally:
        sqlalchemy_event.remove(engine, "before_cursor_execute", record)

    # One to load the user from the token, one for the bookings and their events.
    assert len(statements) == 2


def test_the_total_keeps_its_price_after_a_price_change(client, user):
    event_id = insert_event(price="499.00")
    book(client, user, event_id, 2)
    admin = auth_headers(client, "admin")

    client.put(f"/api/events/{event_id}", json={"price": "999.00"}, headers=admin)

    assert my_bookings(client, user).json()[0]["total_price"] == "998.00"
