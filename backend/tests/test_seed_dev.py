from datetime import UTC, datetime

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Event
from app.scripts.seed_dev import refusal, seed


def test_seed_refuses_test_and_remote_databases():
    assert refusal("postgresql+psycopg://u:p@localhost:5432/ticketing") is None
    assert "test" in refusal("postgresql+psycopg://u:p@localhost:5432/ticketing_test")
    assert "local" in refusal("postgresql+psycopg://u:p@db.example.com:5432/ticketing")


def test_seed_adds_upcoming_events_once(client):
    with SessionLocal() as db:
        added = seed(db)
        again = seed(db)
        events = db.scalars(select(Event)).all()

    assert 6 <= added <= 8
    assert again == 0
    assert len(events) == added
    assert all(event.starts_at > datetime.now(UTC) for event in events)
    assert all(event.city for event in events)
    assert sum(1 for event in events if event.artist_name) >= 3
