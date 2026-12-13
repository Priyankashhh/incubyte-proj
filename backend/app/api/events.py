from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.database import get_db
from app.models import Event
from app.schemas.events import EventCreate, EventResponse
from app.services import event_service

router = APIRouter(prefix="/api/events", tags=["events"])


admin_only = [Depends(require_admin)]


@router.post(
    "", status_code=status.HTTP_201_CREATED, response_model=EventResponse, dependencies=admin_only
)
def create_event(body: EventCreate, db: Annotated[Session, Depends(get_db)]) -> Event:
    return event_service.create(db, body)
