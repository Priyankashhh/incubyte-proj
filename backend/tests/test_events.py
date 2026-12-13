from datetime import datetime

import pytest

from tests.helpers import auth_headers, event_body


@pytest.fixture
def admin(client):
    return auth_headers(client, "admin")


def create(client, headers, **overrides):
    return client.post("/api/events", json=event_body(**overrides), headers=headers)


@pytest.mark.parametrize(
    "extras",
    [{}, {"city": "Pune", "artist_name": "The Strings", "artist_bio": "A four-piece band."}],
    ids=["required-only", "with-city-and-artist"],
)
def test_an_admin_creates_an_event(client, admin, extras):
    body = event_body(price=499, **extras)

    response = client.post("/api/events", json=body, headers=admin)

    assert response.status_code == 201
    created = response.json()
    assert created.pop("id") >= 1
    assert datetime.fromisoformat(created.pop("starts_at")) == datetime.fromisoformat(
        body.pop("starts_at")
    )
    assert created == {
        "city": None,
        "artist_name": None,
        "artist_bio": None,
        **body,
        "price": "499.00",
    }


@pytest.mark.parametrize("role, status", [(None, 401), ("user", 403)], ids=["anonymous", "user"])
def test_only_an_admin_can_create_events(client, role, status):
    headers = auth_headers(client, role) if role else {}

    assert create(client, headers).status_code == status
