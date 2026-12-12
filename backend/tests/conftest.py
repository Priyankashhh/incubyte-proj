import os

import pytest

from app.config import Settings

_settings = Settings()
if not _settings.test_database_url or _settings.test_database_url == _settings.database_url:
    # Tests wipe tables, so they must never share the development database.
    raise pytest.UsageError("TEST_DATABASE_URL must be set and differ from DATABASE_URL")
os.environ["DATABASE_URL"] = _settings.test_database_url

from fastapi.testclient import TestClient
from sqlalchemy import text

from app.database import engine
from app.main import app


@pytest.fixture(scope="session", autouse=True)
def database_is_reachable():
    """A database that is down is a setup error, not a failing ("red") test."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception as error:
        pytest.exit(f"Test database is not reachable: {error}", returncode=2)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client
