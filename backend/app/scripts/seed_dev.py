"""Add sample upcoming events to a LOCAL development database, to look at the UI.

Usage: uv run python -m app.scripts.seed_dev
Safe to repeat: events whose code already exists are left alone.
"""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal, engine
from app.models import Base, Event

# code, name, venue, city, category, days from now, price, seats, artist, bio
EVENTS = [
    ("MUM-JAZZ", "Monsoon Jazz Night", "antiSOCIAL, Khar", "Mumbai", "concert", 5, "799", 120,
     "Asha Rao", "A voice built for small rooms and long rainy evenings."),
    ("BLR-BASS", "Desi Bass Takeover", "Fandom, Koramangala", "Bengaluru", "concert", 9, "999", 250,
     "DJ Kavi", "Folk samples, heavy low end, no requests."),
    ("DEL-LAUGH", "Open Mic After Dark", "The Habitat, Hauz Khas", "Delhi", "other", 12, "349", 8,
     "Ravi Menon", "Ten years of airport jokes and one very good one about his aunt."),
    ("PUN-DEV", "Indie Builders Summit", "Westin Ballroom", "Pune", "conference", 18, "1499", 300,
     None, None),
    ("GHY-FEST", "Brahmaputra Sound Fest", "Sarusajai Grounds", "Guwahati", "concert", 23, "1200",
     500,
     "The River Saints", "Four friends, two dhols and a brass section on loan."),
    ("KOL-PLAY", "The Last Curtain", "Gyan Manch", "Kolkata", "theatre", 30, "550", 40,
     "Mitali Sen", "Thirty years on stage and still nervous before every show."),
    ("HYD-KAB", "Kabaddi Finals", "Gachibowli Indoor Stadium", "Hyderabad", "sports", 37, "300", 0,
     None, None),
    ("CHE-CARN", "Margazhi Night Carnival", "Music Academy", "Chennai", "theatre", 44, "450", 60,
     None, None),
]  # fmt: skip


def refusal(database_url: str) -> str | None:
    """Why this database must not be seeded, or None when it may be."""
    url = make_url(database_url)
    if (url.database or "").endswith("_test"):
        return "Refusing to seed a test database."
    if url.host not in ("localhost", "127.0.0.1", "::1"):
        return "Refusing to seed: only a local database may get sample data."
    return None


def seed(db: Session, events: list[tuple] = EVENTS) -> int:
    """Adds the sample events that are missing and returns how many."""
    existing = set(db.scalars(select(Event.code)))
    tonight = datetime.now(UTC).replace(hour=14, minute=0, second=0, microsecond=0)
    new = [
        Event(
            code=code,
            name=name,
            venue=venue,
            city=city,
            category=category,
            starts_at=tonight + timedelta(days=days),
            price=Decimal(price),
            seats_available=seats,
            artist_name=artist,
            artist_bio=bio,
        )
        for code, name, venue, city, category, days, price, seats, artist, bio in events
        if code not in existing
    ]
    db.add_all(new)
    db.commit()
    return len(new)


def main() -> None:
    if reason := refusal(get_settings().database_url):
        raise SystemExit(reason)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        print(f"Added {seed(db)} sample events.")


if __name__ == "__main__":
    main()
