from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Booking


def add(db: Session, booking: Booking) -> None:
    db.add(booking)


def get_by_id(db: Session, booking_id: int) -> Booking | None:
    return db.get(Booking, booking_id)


def for_user(db: Session, user_id: int) -> list[Booking]:
    query = (
        select(Booking)
        .options(joinedload(Booking.event))
        .where(Booking.user_id == user_id)
        .order_by(Booking.booked_at.desc(), Booking.id.desc())
    )
    return list(db.scalars(query))
