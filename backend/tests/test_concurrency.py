from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from sqlalchemy import func, select

from app.database import SessionLocal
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
