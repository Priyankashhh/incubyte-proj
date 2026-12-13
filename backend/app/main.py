from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, bookings, events
from app.config import get_settings
from app.database import engine
from app.errors import register_error_handlers
from app.models import Base


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # shortcut: create_all never alters tables; move to Alembic once production data exists.
    Base.metadata.create_all(engine)
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Event Ticket Booking API", lifespan=lifespan)
    register_error_handlers(app)
    app.include_router(auth.router)
    app.include_router(events.router)
    app.include_router(bookings.router)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in get_settings().cors_origins.split(",")],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
