from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.database import get_db
from app.models import Booking, User
from app.schemas.bookings import BookingResponse
from app.services import booking_service

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.get("/me", response_model=list[BookingResponse])
def my_bookings(
    user: Annotated[User, Depends(current_user)], db: Annotated[Session, Depends(get_db)]
) -> list[Booking]:
    return booking_service.list_for(db, user.id)
