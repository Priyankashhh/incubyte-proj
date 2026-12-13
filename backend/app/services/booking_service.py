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
from app.models import Booking
from app.repositories import booking_repository
from app.services import event_service

# The largest amount Numeric(10, 2) can hold.
MAX_TOTAL = Decimal("99999999.99")


def _save(db: Session, booking: Booking) -> None:
    db.flush()
    # Reload the values the database set, such as booked_at.
    db.refresh(booking)
    # Load the event now: a lazy load after commit would take a new connection, and if that
    # failed the client would get a 500 for a booking that was saved.
    db.refresh(booking, ["event"])
    db.commit()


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
    _save(db, booking)
    return booking


def list_for(db: Session, user_id: int) -> list[Booking]:
    bookings = booking_repository.for_user(db, user_id)
    db.close()  # returns the connection to the pool
    return bookings


def cancel(db: Session, user_id: int, booking_id: int) -> Booking:
    event_id = booking_repository.event_id_of(db, booking_id)
    if event_id is None:
        raise BookingNotFound
    # Lock order everywhere: the event row first, then the booking row. No deadlocks.
    event = event_service.get_event(db, event_id, lock=True)
    booking = booking_repository.get_by_id(db, booking_id, lock=True)
    # Checked under both locks, so a second cancel sees the first one's result.
    if booking.user_id != user_id:
        raise NotBookingOwner
    if booking.status == "cancelled":
        raise BookingAlreadyCancelled
    event_service.require_not_started(event)
    booking.status = "cancelled"
    booking.cancelled_at = datetime.now(UTC)
    event_service.give_seats(event, booking.tickets)
    _save(db, booking)
    return booking
