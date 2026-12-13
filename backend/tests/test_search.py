import pytest

from tests.helpers import auth_headers, days_from_now, insert_event


@pytest.fixture
def user(client):
    return auth_headers(client)


def search(client, headers, **params):
    response = client.get("/api/events/search", params=params, headers=headers)
    assert response.status_code == 200, response.text
    return [event["code"] for event in response.json()]


def test_name_matches_part_of_it_ignoring_case_among_upcoming_events(client, user):
    insert_event(code="B", name="Summer ROCK Fest", starts_at=days_from_now(20))
    insert_event(code="A", name="Rock Night", starts_at=days_from_now(10))
    insert_event(code="C", name="Jazz Evening")
    insert_event(code="OLD", name="Old Rock", starts_at=days_from_now(-1))

    assert search(client, user, name="rock") == ["A", "B"]
    # LIKE wildcards are ordinary characters here.
    assert search(client, user, name="%") == []
    assert search(client, user, name="R_ck") == []


def test_venue_matches_part_of_it_ignoring_case(client, user):
    insert_event(code="A", venue="City Arena")
    insert_event(code="B", venue="Town Hall")

    assert search(client, user, venue="arena") == ["A"]


def test_city_matches_part_of_it_ignoring_case(client, user):
    insert_event(code="A", city="Navi Mumbai")
    insert_event(code="B", city="Pune")
    insert_event(code="NONE")

    assert search(client, user, city="mumbai") == ["A"]


def test_category_matches_exactly_and_filters_combine(client, user):
    insert_event(code="A", category="concert", venue="City Arena")
    insert_event(code="B", category="sports", venue="City Arena")
    insert_event(code="C", category="concert", venue="Town Hall")

    assert search(client, user, category="concert", venue="arena") == ["A"]


def test_an_unknown_category_is_a_422(client, user):
    response = client.get("/api/events/search", params={"category": "con"}, headers=user)

    assert response.status_code == 422
