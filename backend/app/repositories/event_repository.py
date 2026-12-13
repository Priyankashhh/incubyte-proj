from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas.events import EventSearch


def add(db: Session, event: Event) -> None:
    db.add(event)


def upcoming(db: Session, search: EventSearch | None = None) -> list[Event]:
    search = search or EventSearch()
    conditions = []
    text_filters = (
        (Event.name, search.name),
        (Event.venue, search.venue),
        (Event.city, search.city),
    )
    for column, text in text_filters:
        if text:
            # autoescape: "%" and "_" typed by a user are not wildcards
            conditions.append(column.icontains(text, autoescape=True))
    if search.category:
        conditions.append(Event.category == search.category)
    query = (
        select(Event)
        .where(Event.starts_at > func.now(), *conditions)
        .order_by(Event.starts_at, Event.id)
    )
    return list(db.scalars(query))
