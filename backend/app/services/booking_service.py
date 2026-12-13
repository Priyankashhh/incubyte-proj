from sqlalchemy.orm import Session

from app.errors import NotEnoughSeats
from app.models import Booking
from app.repositories import booking_repository, event_repository


def book(db: Session, user_id: int, event_id: int, tickets: int) -> Booking:
    event = event_repository.get_by_id(db, event_id)
    if tickets > event.seats_available:
        raise NotEnoughSeats
    event.seats_available -= tickets
    total_price = event.price * tickets
    booking = Booking(user_id=user_id, event=event, tickets=tickets, total_price=total_price)
    booking_repository.add(db, booking)
    db.flush()
    db.refresh(booking)
    db.commit()
    return booking
