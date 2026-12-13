import bcrypt
from sqlalchemy import text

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
