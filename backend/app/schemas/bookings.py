from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from app.schemas.events import PositiveCount


class BookRequest(BaseModel):
    tickets: PositiveCount


class BookedEvent(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    starts_at: datetime


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tickets: int
    total_price: Decimal
    status: str
    booked_at: datetime
    cancelled_at: datetime | None
    event: BookedEvent
