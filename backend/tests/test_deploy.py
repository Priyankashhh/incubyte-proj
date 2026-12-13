"""Settings a hosted deployment depends on: browser origins and Neon's connections."""

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.database import engine
from app.main import create_app

PASSWORD = "hunter2Secret"
URL = f"postgresql+psycopg://u:{PASSWORD}@localhost:5432/ticketing"


def settings(**values):
    return Settings(**{"database_url": URL, "jwt_secret": "x" * 32, "_env_file": None} | values)


def test_cors_origins_are_trimmed_without_trailing_slashes_or_blanks():
    raw = "https://app.vercel.app/, http://localhost:5173 , ,"

    assert settings(cors_origins=raw).cors_origins.split(",") == [
        "https://app.vercel.app",
        "http://localhost:5173",
    ]


@pytest.mark.parametrize(
    "origin, allowed",
    [("https://app.vercel.app", "https://app.vercel.app"), ("https://evil.example", None)],
)
def test_preflight_allows_only_the_configured_frontend(monkeypatch, origin, allowed):
    monkeypatch.setenv("CORS_ORIGINS", "https://app.vercel.app/")
    get_settings.cache_clear()
    try:
        app = create_app()
    finally:
        get_settings.cache_clear()

    # No lifespan: a preflight never reaches the database.
    response = TestClient(app).options(
        "/api/health", headers={"Origin": origin, "Access-Control-Request-Method": "GET"}
    )

    assert response.headers.get("access-control-allow-origin") == allowed


@pytest.mark.parametrize("scheme", ["postgres", "postgresql"])
def test_hosted_database_urls_use_the_psycopg_driver(scheme):
    rest = f"u:{PASSWORD}@ep-x.neon.tech/ticketing?sslmode=require"

    url = settings(database_url=f"{scheme}://{rest}").database_url

    assert url == f"postgresql+psycopg://{rest}"


def test_engine_replaces_connections_neon_has_dropped():
    # SQLAlchemy exposes neither option publicly.
    assert engine.pool._pre_ping is True
    assert engine.pool._recycle == 300
