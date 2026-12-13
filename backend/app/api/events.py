from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import current_user, require_admin
from app.database import get_db
from app.models import Event
from app.schemas.events import EventCreate, EventResponse
from app.services import event_service

router = APIRouter(prefix="/api/events", tags=["events"])


logged_in = [Depends(current_user)]
admin_only = [Depends(require_admin)]


@router.get("", response_model=list[EventResponse], dependencies=logged_in)
def list_events(db: Annotated[Session, Depends(get_db)]) -> list[Event]:
    return event_service.list_upcoming(db)


@router.post(
    "", status_code=status.HTTP_201_CREATED, response_model=EventResponse, dependencies=admin_only
)
def create_event(body: EventCreate, db: Annotated[Session, Depends(get_db)]) -> Event:
    return event_service.create(db, body)
