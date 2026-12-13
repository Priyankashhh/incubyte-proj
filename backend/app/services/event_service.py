from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import DuplicateEventCode
from app.models import Event
from app.repositories import event_repository
from app.schemas.events import EventCreate


def _commit(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError:
        # Input is validated, so the unique code is the only constraint left to break.
        raise DuplicateEventCode from None


def create(db: Session, data: EventCreate) -> Event:
    event = Event(**data.model_dump())
    event_repository.add(db, event)
    _commit(db)
    # Reload so the response shows stored values, e.g. a price of 499 as 499.00.
    db.refresh(event)
    return event
