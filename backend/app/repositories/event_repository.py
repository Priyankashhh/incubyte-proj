from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas.events import EventSearch


def add(db: Session, event: Event) -> None:
    db.add(event)


def upcoming(db: Session, search: EventSearch | None = None) -> list[Event]:
    search = search or EventSearch()
    conditions = []
    for column, text in ((Event.name, search.name), (Event.venue, search.venue)):
        if text:
            # autoescape: "%" and "_" typed by a user are not wildcards
            conditions.append(column.icontains(text, autoescape=True))
    query = (
        select(Event)
        .where(Event.starts_at > func.now(), *conditions)
        .order_by(Event.starts_at, Event.id)
    )
    return list(db.scalars(query))
