from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.orm import Session

from app.api.deps import current_user, require_admin
from app.database import get_db
from app.models import Booking, Event, User
from app.schemas.bookings import BookingResponse, BookRequest
from app.schemas.events import (
    AddSeatsRequest,
    EventCreate,
    EventResponse,
    EventSearch,
    EventUpdate,
)
from app.services import booking_service, event_service

# The database id is a 32-bit integer; anything larger would crash the query.
EventId = Annotated[int, Path(ge=1, le=2**31 - 1)]

router = APIRouter(prefix="/api/events", tags=["events"])
logged_in = [Depends(current_user)]
admin_only = [Depends(require_admin)]


@router.get("", response_model=list[EventResponse], dependencies=logged_in)
def list_events(db: Annotated[Session, Depends(get_db)]) -> list[Event]:
    return event_service.list_upcoming(db)


@router.get("/search", response_model=list[EventResponse], dependencies=logged_in)
def search_events(
    search: Annotated[EventSearch, Query()], db: Annotated[Session, Depends(get_db)]
) -> list[Event]:
    return event_service.list_upcoming(db, search)


@router.post(
    "", status_code=status.HTTP_201_CREATED, response_model=EventResponse, dependencies=admin_only
)
def create_event(body: EventCreate, db: Annotated[Session, Depends(get_db)]) -> Event:
    return event_service.create(db, body)


@router.put("/{event_id}", response_model=EventResponse, dependencies=admin_only)
def update_event(
    event_id: EventId, body: EventUpdate, db: Annotated[Session, Depends(get_db)]
) -> Event:
    return event_service.update(db, event_id, body)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=admin_only)
def delete_event(event_id: EventId, db: Annotated[Session, Depends(get_db)]) -> None:
    event_service.delete(db, event_id)


@router.post("/{event_id}/add-seats", response_model=EventResponse, dependencies=admin_only)
def add_seats(
    event_id: EventId, body: AddSeatsRequest, db: Annotated[Session, Depends(get_db)]
) -> Event:
    return event_service.add_seats(db, event_id, body.seats)


@router.post(
    "/{event_id}/book", status_code=status.HTTP_201_CREATED, response_model=BookingResponse
)
def book_tickets(
    event_id: EventId,
    body: BookRequest,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> Booking:
    return booking_service.book(db, user.id, event_id, body.tickets)
