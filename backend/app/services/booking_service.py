from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.errors import (
    BookingAlreadyCancelled,
    BookingNotFound,
    NotBookingOwner,
    NotEnoughSeats,
    TotalTooLarge,
)
from app.models import Booking, Event
from app.repositories import booking_repository
from app.services import event_service

# The largest amount Numeric(10, 2) can hold.
MAX_TOTAL = Decimal("99999999.99")


def book(db: Session, user_id: int, event_id: int, tickets: int) -> Booking:
    # Locked until commit, so simultaneous bookings check the seats one at a time.
    event = event_service.get_event(db, event_id, lock=True)
    event_service.require_not_started(event)
    if tickets > event.seats_available:
        raise NotEnoughSeats
    total_price = event.price * tickets
    if total_price > MAX_TOTAL:
        raise TotalTooLarge
    event.seats_available -= tickets
    booking = Booking(user_id=user_id, event=event, tickets=tickets, total_price=total_price)
    booking_repository.add(db, booking)
    db.flush()
    db.refresh(booking)
    db.commit()
    return booking


def list_for(db: Session, user_id: int) -> list[Booking]:
    return booking_repository.for_user(db, user_id)


def cancel(db: Session, user_id: int, booking_id: int) -> Booking:
    booking = booking_repository.get_by_id(db, booking_id)
    if booking is None:
        raise BookingNotFound
    if booking.user_id != user_id:
        raise NotBookingOwner
    if booking.status == "cancelled":
        raise BookingAlreadyCancelled
    event_service.require_not_started(booking.event)
    booking.status = "cancelled"
    booking.cancelled_at = datetime.now(UTC)
    booking.event.seats_available = Event.seats_available + booking.tickets
    db.flush()
    db.refresh(booking)
    db.commit()
    return booking
