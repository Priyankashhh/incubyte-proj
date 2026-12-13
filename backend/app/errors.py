from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class DomainError(Exception):
    status_code = 400
    detail = "Request failed"
    headers: dict[str, str] | None = None


class EmailAlreadyRegistered(DomainError):
    status_code = 409
    detail = "Email is already registered"


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(DomainError)
    def domain_error(request: Request, error: DomainError) -> JSONResponse:
        return JSONResponse({"detail": error.detail}, error.status_code, error.headers)
