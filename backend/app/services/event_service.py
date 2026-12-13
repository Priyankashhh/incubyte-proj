from sqlalchemy.orm import Session

from app.models import Event
from app.repositories import event_repository
from app.schemas.events import EventCreate


def create(db: Session, data: EventCreate) -> Event:
    event = Event(**data.model_dump())
    event_repository.add(db, event)
    db.commit()
    # Reload so the response shows stored values, e.g. a price of 499 as 499.00.
    db.refresh(event)
    return event
