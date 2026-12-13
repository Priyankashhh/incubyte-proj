import os

import pytest

from app.config import Settings
from tests.db_guard import unsafe_reason

_settings = Settings()
# Tests wipe tables, so they must never share the development database.
if _reason := unsafe_reason(_settings.database_url, _settings.test_database_url):
    raise pytest.UsageError(_reason)
os.environ["DATABASE_URL"] = _settings.test_database_url

from fastapi.testclient import TestClient
from sqlalchemy import text

from app.database import engine
from app.main import app
from app.models import Base


@pytest.fixture(scope="session")
def database_is_reachable():
    """A database that is down is a setup error, not a failing ("red") test."""
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception as error:
        # The error text is not printed: it can contain parts of the connection URL.
        pytest.exit(
            f"Test database is not reachable ({type(error).__name__}). "
            "Check that PostgreSQL is running and the URLs in backend/.env.",
            returncode=2,
        )


@pytest.fixture
def client(database_is_reachable):
    with TestClient(app) as test_client:
        yield test_client
    # Children first, so foreign keys never block the cleanup.
    with engine.begin() as connection:
        for table in reversed(Base.metadata.sorted_tables):
            connection.execute(table.delete())
