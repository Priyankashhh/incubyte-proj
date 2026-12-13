"""Six demo events for looking over every screen of a LOCAL app.

Usage: uv run python -m app.scripts.seed_demo
Safe to repeat, and refuses a test or remote database (the same guard as seed_dev).
"""

from app.config import get_settings
from app.database import SessionLocal, engine
from app.models import Base
from app.scripts.seed_dev import refusal, seed

# code, name, venue, city, category, days from now, price, seats, artist, bio
DEMO_EVENTS = [
    ("NAKHRA-FRI", "Nakhra Friday", "The Continental", "Mumbai", "concert", 5, "1500", 14,
     "DJ Nakhra", "Bollywood edits, big brass and no slow songs after midnight."),
    ("DESI-HOUSE", "Desi House", "Indigo Live", "Bengaluru", "concert", 6, "1200", 42,
     "Kavya Menon", "House beats built from old film percussion."),
    ("NO-SLEEP", "No Sleep Club", "Bunker X", "Delhi", "other", 8, "999", 85,
     "Bunker Collective", "Four selectors, one booth, doors open late."),
    ("KALAKAAR", "Kalakaar Live", "Rabindra Bhawan", "Guwahati", "theatre", 12, "550", 120,
     "The Kalakaar Troupe", "Street theatre that moved indoors and kept its drums."),
    ("BLR-DEVSUM", "Bengaluru Indie Dev Summit", "NIMHANS Convention Centre", "Bengaluru",
     "conference", 18, "1499", 300, None, None),
    ("DERBY-00", "Midnight Derby", "Jawaharlal Nehru Stadium", "Delhi", "sports", 22, "800", 0,
     None, None),
]  # fmt: skip


def main() -> None:
    if reason := refusal(get_settings().database_url):
        raise SystemExit(reason)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        print(f"Added {seed(db, DEMO_EVENTS)} demo events.")


if __name__ == "__main__":
    main()
