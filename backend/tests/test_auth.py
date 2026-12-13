import bcrypt
import jwt
import pytest
from sqlalchemy import text

from app.config import get_settings
from app.database import engine

NEW_USER = {"name": "Asha", "email": "asha@example.com", "password": "correct-horse"}


def register(client, **overrides):
    return client.post("/api/auth/register", json={**NEW_USER, **overrides})


def test_register_creates_a_normal_user(client):
    response = register(client)

    assert response.status_code == 201
    body = response.json()
    assert body == {"id": body["id"], "name": "Asha", "email": "asha@example.com", "role": "user"}


def test_register_stores_a_bcrypt_hash_not_the_password(client):
    register(client)

    with engine.connect() as connection:
        stored = connection.execute(text("SELECT password_hash FROM users")).scalar_one()
    assert bcrypt.checkpw(NEW_USER["password"].encode(), stored.encode())


def test_register_cannot_create_an_admin(client):
    response = register(client, role="admin")

    assert response.status_code == 201
    assert response.json()["role"] == "user"


def test_register_rejects_an_email_that_is_already_taken(client):
    register(client)

    response = register(client)

    assert response.status_code == 409
    assert response.json() == {"detail": "Email is already registered"}


def test_register_treats_email_case_and_spaces_as_the_same_address(client):
    first = register(client, email="  User@Mail.com ")

    assert first.json()["email"] == "user@mail.com"
    assert register(client, email="user@mail.com").status_code == 409


@pytest.mark.parametrize(
    "overrides",
    [
        {"password": "a" * 7},
        {"password": "a" * 73},
        # 25 characters but 75 bytes: bcrypt's limit is in bytes.
        {"password": "€" * 25},
        {"name": "   "},
        {"name": "a" * 101},
        {"email": "not-an-email"},
    ],
)
def test_register_rejects_invalid_input(client, overrides):
    assert register(client, **overrides).status_code == 422


@pytest.mark.parametrize("password", ["a" * 8, "a" * 72])
def test_register_accepts_passwords_at_the_limits(client, password):
    assert register(client, password=password).status_code == 201


def test_validation_errors_use_a_string_detail_without_echoing_the_password(client):
    response = register(client, password="s3cret!")

    assert response.status_code == 422
    assert response.json() == {
        "detail": "password: Value error, Password must be 8 to 72 bytes long"
    }


def login(client, email=NEW_USER["email"], password=NEW_USER["password"]):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_login_returns_a_token_and_the_role(client):
    user_id = register(client).json()["id"]

    response = login(client, email="ASHA@example.com")

    assert response.status_code == 200
    body = response.json()
    assert (body["token_type"], body["role"]) == ("bearer", "user")
    claims = jwt.decode(body["access_token"], get_settings().jwt_secret, algorithms=["HS256"])
    assert claims["sub"] == str(user_id)
    assert claims["exp"] - claims["iat"] == get_settings().token_minutes * 60


@pytest.mark.parametrize(
    "credentials",
    [
        {"password": "wrong-password"},
        {"email": "nobody@example.com"},
        # bcrypt raises above 72 bytes; this must be a refusal, not a 500.
        {"password": "a" * 73},
    ],
)
def test_login_rejects_bad_credentials_with_one_message(client, credentials):
    register(client)

    response = login(client, **credentials)

    assert response.status_code == 401
    assert response.json() == {"detail": "Incorrect email or password"}
    assert response.headers["www-authenticate"] == "Bearer"


@pytest.mark.parametrize(
    "path, body, status",
    [
        # PostgreSQL cannot store NUL, and a lone surrogate cannot be encoded as UTF-8.
        ("register", '{"name":"a\\u0000b","email":"asha@example.com","password":"abcdefgh"}', 422),
        ("login", '{"email":"asha@example.com","password":"\\ud800abcdefgh"}', 401),
    ],
)
def test_unstorable_characters_are_refused_not_a_server_error(client, path, body, status):
    register(client, email="asha@example.com")

    response = client.post(
        f"/api/auth/{path}", content=body, headers={"content-type": "application/json"}
    )

    assert response.status_code == status
