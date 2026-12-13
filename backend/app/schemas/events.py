from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class EventCreate(BaseModel):
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Decimal
    seats_available: int
    city: str | None = None
    artist_name: str | None = None
    artist_bio: str | None = None


class EventResponse(EventCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
