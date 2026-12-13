from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import (
    AfterValidator,
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    model_validator,
)


def text_of(max_length: int):
    # PostgreSQL cannot store NUL characters.
    return Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, min_length=1, max_length=max_length, pattern=r"^[^\x00]*$"
        ),
    ]


def fits_every_timezone(value: datetime) -> datetime:
    # Near year 9999, reading the value back in another timezone overflows and breaks the list.
    if value.year > 9000:
        raise ValueError("Date is too far in the future")
    return value


Code = text_of(50)
Title = text_of(200)
Category = Literal["concert", "conference", "sports", "theatre", "other"]
StartsAt = Annotated[AwareDatetime, AfterValidator(fits_every_timezone)]
Price = Annotated[
    Decimal,
    Field(ge=0, max_digits=10, decimal_places=2),
    # "0E-20000" passes the limits above, but PostgreSQL cannot read it: rewrite as 0.00.
    AfterValidator(lambda value: value.quantize(Decimal("0.01"))),
]
# strict: "2", 2.5 and true are not whole numbers
SeatCount = Annotated[int, Field(strict=True, ge=0, le=1_000_000)]
ShortText = text_of(100)
Bio = text_of(2000)
# For amounts to add or book: a whole number of at least one.
PositiveCount = Annotated[int, Field(strict=True, ge=1, le=1_000_000)]


class EventCreate(BaseModel):
    code: Code
    name: Title
    venue: Title
    category: Category
    starts_at: StartsAt
    price: Price
    seats_available: SeatCount
    city: ShortText | None = None
    artist_name: ShortText | None = None
    artist_bio: Bio | None = None


class EventUpdate(BaseModel):
    # forbid: seats change only through add-seats, so a silently ignored field would mislead.
    model_config = ConfigDict(extra="forbid")

    # Defaults are not validated: a field may be left out, but a required one cannot be null.
    code: Code = None
    name: Title = None
    venue: Title = None
    category: Category = None
    starts_at: StartsAt = None
    price: Price = None
    city: ShortText | None = None
    artist_name: ShortText | None = None
    artist_bio: Bio | None = None


class AddSeatsRequest(BaseModel):
    seats: PositiveCount


class EventSearch(BaseModel):
    name: Title | None = None
    venue: Title | None = None
    city: ShortText | None = None
    category: Category | None = None
    date_from: date | None = None
    date_to: date | None = None
    min_price: Price | None = None
    max_price: Price | None = None

    @model_validator(mode="before")
    @classmethod
    def drop_blank_filters(cls, params: dict) -> dict:
        # A submitted but empty search box means "no filter".
        return {key: value for key, value in params.items() if str(value).strip()}


class EventResponse(BaseModel):
    # Plain types: stored rows are returned as they are, not re-validated.
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Decimal
    seats_available: int
    city: str | None
    artist_name: str | None
    artist_bio: str | None
