from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class DomainError(Exception):
    status_code = 400
    detail = "Request failed"
    headers: dict[str, str] | None = None


class EmailAlreadyRegistered(DomainError):
    status_code = 409
    detail = "Email is already registered"


class InvalidCredentials(DomainError):
    status_code = 401
    detail = "Incorrect email or password"
    headers = {"WWW-Authenticate": "Bearer"}


class NotAuthenticated(DomainError):
    status_code = 401
    detail = "Not authenticated"
    headers = {"WWW-Authenticate": "Bearer"}


class NotAdmin(DomainError):
    status_code = 403
    detail = "Admin access required"


class DuplicateEventCode(DomainError):
    status_code = 409
    detail = "Event code is already in use"


class EventInPast(DomainError):
    detail = "Event start time must be in the future"


class EventNotFound(DomainError):
    status_code = 404
    detail = "Event not found"


class EventAlreadyStarted(DomainError):
    detail = "Event has already started"


class EventHasBookings(DomainError):
    status_code = 409
    detail = "Event has bookings and cannot be deleted"


class NotEnoughSeats(DomainError):
    detail = "Not enough seats available"


class TotalTooLarge(DomainError):
    detail = "Booking total is too large"


class BookingNotFound(DomainError):
    status_code = 404
    detail = "Booking not found"


class NotBookingOwner(DomainError):
    status_code = 403
    detail = "You can only cancel your own bookings"


class BookingAlreadyCancelled(DomainError):
    detail = "Booking is already cancelled"


class TooManySeats(DomainError):
    detail = "Too many seats for one event"


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(DomainError)
    def domain_error(request: Request, error: DomainError) -> JSONResponse:
        return JSONResponse({"detail": error.detail}, error.status_code, error.headers)

    @app.exception_handler(RequestValidationError)
    def invalid_request(request: Request, error: RequestValidationError) -> JSONResponse:
        # Only the location and message: the submitted value may be a password.
        messages = (
            f"{'.'.join(map(str, e['loc'][1:])) or e['loc'][0]}: {e['msg']}" for e in error.errors()
        )
        return JSONResponse({"detail": "; ".join(messages)}, 422)
