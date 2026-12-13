from sqlalchemy.orm import Session

from app.models import Booking


def add(db: Session, booking: Booking) -> None:
    db.add(booking)
