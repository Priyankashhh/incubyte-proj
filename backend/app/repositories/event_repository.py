from datetime import UTC, datetime, time

from sqlalchemy import ColumnElement, func, select
from sqlalchemy.orm import Session

from app.models import Event
from app.schemas.events import EventSearch


def add(db: Session, event: Event) -> None:
    db.add(event)


def get_by_id(db: Session, event_id: int, *, lock: bool = False) -> Event | None:
    # lock: SELECT ... FOR UPDATE, held until the transaction ends
    return db.get(Event, event_id, with_for_update=lock)


def _conditions(search: EventSearch) -> list[ColumnElement[bool]]:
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
    # Whole days in UTC, both ends included.
    if search.date_from:
        conditions.append(Event.starts_at >= datetime.combine(search.date_from, time.min, UTC))
    if search.date_to:
        conditions.append(Event.starts_at <= datetime.combine(search.date_to, time.max, UTC))
    if search.min_price is not None:
        conditions.append(Event.price >= search.min_price)
    if search.max_price is not None:
        conditions.append(Event.price <= search.max_price)
    return conditions


def upcoming(db: Session, search: EventSearch | None = None) -> list[Event]:
    conditions = _conditions(search) if search else []
    query = (
        select(Event)
        .where(Event.starts_at > func.now(), *conditions)
        .order_by(Event.starts_at, Event.id)
    )
    return list(db.scalars(query))


def delete(db: Session, event: Event) -> None:
    db.delete(event)
