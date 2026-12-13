from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
import pytest
from fastapi import Depends
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.api.deps import current_user, require_admin
from app.config import get_settings
from app.database import engine
from app.main import create_app
from tests.test_auth import login, register


@pytest.fixture
def probe(client):
    """The app plus a protected route that exists only in tests."""
    app = create_app()

    @app.get("/probe/me")
    def me(user: Annotated[object, Depends(current_user)]) -> dict[str, str | None]:
        return {"email": getattr(user, "email", None)}

    @app.get("/probe/admin", dependencies=[Depends(require_admin)])
    def admin_only() -> None:
        return None

    with TestClient(app) as probe_client:
        yield probe_client


def bearer(token):
    return {"Authorization": f"Bearer {token}"}


def sign(claims, secret=None, **overrides):
    claims = {"exp": datetime.now(UTC) + timedelta(minutes=5), **claims, **overrides}
    return jwt.encode(claims, secret or get_settings().jwt_secret, algorithm="HS256")


def test_a_valid_token_identifies_the_user(probe):
    register(probe)
    token = login(probe).json()["access_token"]

    response = probe.get("/probe/me", headers=bearer(token))

    assert response.json() == {"email": "asha@example.com"}


def assert_refused(response):
    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}
    assert response.headers["www-authenticate"] == "Bearer"


def test_no_token_is_refused(probe):
    assert_refused(probe.get("/probe/me"))


@pytest.mark.parametrize(
    "make_token",
    [
        lambda uid: "not-a-jwt",
        lambda uid: sign({"sub": uid}, exp=datetime.now(UTC) - timedelta(seconds=1)),
        lambda uid: sign({"sub": uid}, secret="another-secret-of-at-least-32-bytes!"),
        lambda uid: jwt.encode({"sub": uid}, get_settings().jwt_secret, algorithm="HS256"),
        lambda uid: sign({}),
        lambda uid: sign({"sub": "abc"}),
        lambda uid: sign({"sub": "99999999999999999999"}),
    ],
    ids=["garbage", "expired", "wrong-key", "no-expiry", "no-subject", "bad-subject", "huge-id"],
)
def test_bad_tokens_are_refused(probe, make_token):
    user_id = str(register(probe).json()["id"])

    assert_refused(probe.get("/probe/me", headers=bearer(make_token(user_id))))


def test_a_token_of_a_deleted_user_is_refused(probe):
    register(probe)
    token = login(probe).json()["access_token"]
    with engine.begin() as connection:
        connection.execute(text("DELETE FROM users"))

    assert_refused(probe.get("/probe/me", headers=bearer(token)))


def set_role(role):
    with engine.begin() as connection:
        connection.execute(text("UPDATE users SET role = :role"), {"role": role})


@pytest.mark.parametrize("role, status", [("admin", 200), ("user", 403)])
def test_admin_routes_follow_the_role_in_the_database(probe, role, status):
    register(probe)
    # The token is issued while the user is an admin; a later demotion must still apply.
    set_role("admin")
    token = login(probe).json()["access_token"]
    set_role(role)

    assert probe.get("/probe/admin", headers=bearer(token)).status_code == status


def test_admin_routes_refuse_anonymous_requests(probe):
    assert_refused(probe.get("/probe/admin"))
