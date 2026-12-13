from sqlalchemy.orm import Session

from app.models import Event


def add(db: Session, event: Event) -> None:
    db.add(event)
