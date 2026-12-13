from datetime import UTC, datetime, timedelta

from sqlalchemy import select, text

from app.database import SessionLocal, engine
from app.models import Booking, Event, User
from tests.test_auth import login, register


def auth_headers(client, role="user", email=None):
    """Registers an account, gives it the role and returns its Authorization header."""
    email = email or f"{role}@example.com"
    register(client, email=email)
    with engine.begin() as connection:
        connection.execute(
            text("UPDATE users SET role = :role WHERE email = :email"),
            {"role": role, "email": email},
        )
    token = login(client, email=email).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def days_from_now(days):
    return (datetime.now(UTC) + timedelta(days=days)).isoformat()


def insert_event(**overrides):
    """Writes straight to the table, for states the API refuses, such as a past event."""
    fields = event_body(**overrides)
    fields["starts_at"] = datetime.fromisoformat(fields["starts_at"])
    with SessionLocal() as session:
        event = Event(**fields)
        session.add(event)
        session.commit()
        return event.id


def insert_booking(event_id, **overrides):
    """A booking of the first user, written straight to the table."""
    with SessionLocal() as session:
        user_id = session.scalar(select(User.id).limit(1))
        fields = {"tickets": 1, "total_price": "499.00", **overrides}
        session.add(Booking(user_id=user_id, event_id=event_id, **fields))
        session.commit()


def event_body(**overrides):
    return {
        "code": "ROCK-1",
        "name": "Rock Night",
        "venue": "City Arena",
        "category": "concert",
        "starts_at": days_from_now(7),
        "price": "499.00",
        "seats_available": 100,
        **overrides,
    }
