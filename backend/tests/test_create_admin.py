import pytest
from pydantic import ValidationError

from app.database import SessionLocal
from app.errors import EmailAlreadyRegistered
from app.scripts.create_admin import create_admin, main
from tests.test_auth import login, register


def test_create_admin_makes_an_account_that_logs_in_as_admin(client):
    with SessionLocal() as db:
        create_admin(db, "Root", "Root@Example.com", "correct-horse")

    response = login(client, email="root@example.com")

    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_create_admin_applies_the_registration_rules(client):
    with SessionLocal() as db, pytest.raises(ValidationError):
        create_admin(db, "Root", "root@example.com", "short")


def test_create_admin_does_not_take_over_an_existing_account(client):
    register(client)

    with SessionLocal() as db, pytest.raises(EmailAlreadyRegistered):
        create_admin(db, "Root", "asha@example.com", "another-password")

    assert login(client).json()["role"] == "user"


@pytest.mark.parametrize(
    "password, message",
    [("correct-horse", "Admin created: root@example.com"), ("short", "8 to 72 bytes")],
)
def test_the_command_reports_the_outcome_without_printing_the_password(
    client, monkeypatch, capsys, password, message
):
    monkeypatch.setattr("sys.argv", ["create_admin", "root@example.com", "Root"])
    monkeypatch.setattr("getpass.getpass", lambda prompt: password)

    try:
        main()
    except SystemExit as error:
        print(error)

    output = capsys.readouterr().out
    assert message in output
    assert password not in output
