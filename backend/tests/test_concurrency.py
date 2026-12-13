from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from sqlalchemy import event as sqlalchemy_event
from sqlalchemy import func, select

from app.database import SessionLocal, engine
from app.errors import DomainError
from app.models import Booking, Event, User
from app.services import booking_service
from tests.helpers import auth_headers, insert_event

# Below the connection pool's limit of 15, so every thread gets a connection.
THREADS = 10


def race(action):
    """Runs action(db) in THREADS sessions at once; returns "ok" or the refusal of each."""
    barrier = Barrier(THREADS, timeout=10)

    def worker(_):
        db = SessionLocal()
        try:
            db.connection()  # connect first, so the threads really start together
            barrier.wait()
            action(db)
            return "ok"
        except DomainError as error:
            return error.detail
        finally:
            # An open transaction would keep its locks and hang the table cleanup.
            db.close()

    with ThreadPoolExecutor(THREADS) as pool:
        return sorted(pool.map(worker, range(THREADS)))


def first_user_id():
    with SessionLocal() as db:
        return db.scalar(select(User.id).limit(1))


def test_the_last_seats_are_never_oversold(client):
    auth_headers(client)
    user_id = first_user_id()
    event_id = insert_event(seats_available=3)

    results = race(lambda db: booking_service.book(db, user_id, event_id, 1))

    assert results == ["Not enough seats available"] * 7 + ["ok"] * 3
    with SessionLocal() as db:
        assert db.get(Event, event_id).seats_available == 0
        assert db.scalar(select(func.sum(Booking.tickets))) == 3


def test_a_booking_cancelled_by_many_requests_is_refunded_once(client):
    auth_headers(client)
    user_id = first_user_id()
    event_id = insert_event(seats_available=10)
    with SessionLocal() as db:
        booking_id = booking_service.book(db, user_id, event_id, 3).id

    results = race(lambda db: booking_service.cancel(db, user_id, booking_id))

    assert results == ["Booking is already cancelled"] * 9 + ["ok"]
    with SessionLocal() as db:
        assert db.get(Event, event_id).seats_available == 10


def test_cancelling_locks_the_event_before_the_booking(client):
    auth_headers(client)
    user_id = first_user_id()
    event_id = insert_event()
    locked = []

    def record(conn, cursor, statement, *args):
        if "FOR UPDATE" in statement:
            locked.append("bookings" if "FROM bookings" in statement else "events")

    with SessionLocal() as db:
        booking_id = booking_service.book(db, user_id, event_id, 1).id
    sqlalchemy_event.listen(engine, "before_cursor_execute", record)
    try:
        with SessionLocal() as db:
            booking_service.cancel(db, user_id, booking_id)
    finally:
        sqlalchemy_event.remove(engine, "before_cursor_execute", record)

    # The same order as booking takes, so the two can never deadlock.
    assert locked == ["events", "bookings"]


# Far more requests than the pool has connections (15) or the server has threads (40).
BURST = 100


@pytest.mark.parametrize(
    "send, status",
    [
        (lambda client, user, event_id: client.get("/api/events", headers=user), 200),
        (lambda client, user, event_id: client.get("/api/bookings/me", headers=user), 200),
        (
            lambda client, user, event_id: client.post(
                f"/api/events/{event_id}/book", json={"tickets": 1}, headers=user
            ),
            201,
        ),
        (
            lambda client, user, event_id: client.post(
                "/api/auth/login",
                json={"email": "user@example.com", "password": "correct-horse"},
            ),
            200,
        ),
    ],
    ids=["list-events", "my-bookings", "book", "login"],
)
def test_a_burst_of_requests_is_served_without_running_out_of_connections(client, send, status):
    user = auth_headers(client)
    event_id = insert_event(seats_available=BURST)

    with ThreadPoolExecutor(BURST) as pool:
        statuses = list(pool.map(lambda _: send(client, user, event_id).status_code, range(BURST)))

    assert statuses == [status] * BURST
