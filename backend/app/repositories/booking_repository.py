from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Booking


def add(db: Session, booking: Booking) -> None:
    db.add(booking)


def event_id_of(db: Session, booking_id: int) -> int | None:
    # Only the column: nothing is cached, so the locked read later sees the latest row.
    return db.scalar(select(Booking.event_id).where(Booking.id == booking_id))


def get_by_id(db: Session, booking_id: int, *, lock: bool = False) -> Booking | None:
    return db.get(Booking, booking_id, with_for_update=lock)


def for_user(db: Session, user_id: int) -> list[Booking]:
    query = (
        select(Booking)
        .options(joinedload(Booking.event))
        .where(Booking.user_id == user_id)
        .order_by(Booking.booked_at.desc(), Booking.id.desc())
    )
    return list(db.scalars(query))
