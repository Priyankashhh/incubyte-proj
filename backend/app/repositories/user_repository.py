from sqlalchemy.orm import Session

from app.models import User


def add(db: Session, user: User) -> None:
    db.add(user)
