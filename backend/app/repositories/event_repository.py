from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Event


def add(db: Session, event: Event) -> None:
    db.add(event)


def upcoming(db: Session) -> list[Event]:
    query = select(Event).where(Event.starts_at > func.now()).order_by(Event.starts_at, Event.id)
    return list(db.scalars(query))
