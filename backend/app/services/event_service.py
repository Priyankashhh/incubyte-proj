from datetime import UTC, datetime

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import (
    DuplicateEventCode,
    EventAlreadyStarted,
    EventHasBookings,
    EventInPast,
    EventNotFound,
    TooManySeats,
)
from app.models import Event
from app.repositories import event_repository
from app.schemas.events import EventCreate, EventSearch, EventUpdate


def _save(db: Session, event: Event) -> None:
    try:
        db.flush()
        # Reload before committing, while no one else can delete the row. The response then
        # shows stored values, e.g. a price of 499 as 499.00.
        db.refresh(event)
        db.commit()
    except IntegrityError:
        # Input is validated, so the unique code is the only constraint left to break.
        raise DuplicateEventCode from None


def _require_future(starts_at: datetime) -> None:
    if starts_at <= datetime.now(UTC):
        raise EventInPast


def list_upcoming(db: Session, search: EventSearch | None = None) -> list[Event]:
    events = event_repository.upcoming(db, search)
    db.close()  # returns the connection to the pool
    return events


def create(db: Session, data: EventCreate) -> Event:
    _require_future(data.starts_at)
    event = Event(**data.model_dump())
    event_repository.add(db, event)
    _save(db, event)
    return event


def get_event(db: Session, event_id: int, *, lock: bool = False) -> Event:
    event = event_repository.get_by_id(db, event_id, lock=lock)
    if event is None:
        raise EventNotFound
    return event


def require_not_started(event: Event) -> None:
    if event.starts_at <= datetime.now(UTC):
        raise EventAlreadyStarted


def update(db: Session, event_id: int, data: EventUpdate) -> Event:
    # Locked so a simultaneous delete cannot remove the row halfway through.
    event = get_event(db, event_id, lock=True)
    require_not_started(event)
    if data.starts_at:
        _require_future(data.starts_at)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(event, field, value)
    _save(db, event)
    return event


def delete(db: Session, event_id: int) -> None:
    event_repository.delete(db, get_event(db, event_id))
    try:
        db.commit()
    except IntegrityError:
        # The foreign key decides, so a booking made at the same moment cannot slip through.
        raise EventHasBookings from None


def give_seats(event: Event, seats: int) -> None:
    """Adds seats to an event whose row the caller has locked."""
    # The column is a 32-bit integer; the row lock keeps this check true until commit.
    if event.seats_available + seats > 2**31 - 1:
        raise TooManySeats
    # Added inside the database, so two simultaneous requests cannot overwrite each other.
    event.seats_available = Event.seats_available + seats


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    event = get_event(db, event_id, lock=True)
    require_not_started(event)
    give_seats(event, seats)
    _save(db, event)
    return event
