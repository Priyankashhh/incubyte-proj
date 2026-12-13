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


def test_the_date_range_covers_whole_days(client, user):
    insert_event(code="DAY1", starts_at="2099-03-01T23:30:00+00:00")
    insert_event(code="DAY2", starts_at="2099-03-02T00:00:00+00:00")
    insert_event(code="DAY3", starts_at="2099-03-03T23:59:59+00:00")

    assert search(client, user, date_from="2099-03-02") == ["DAY2", "DAY3"]
    assert search(client, user, date_to="2099-03-01") == ["DAY1"]
    assert search(client, user, date_from="2099-03-02", date_to="2099-03-02") == ["DAY2"]
    # The last representable day must not overflow.
    assert search(client, user, date_to="9999-12-31") == ["DAY1", "DAY2", "DAY3"]


def test_the_price_range_includes_both_ends(client, user):
    insert_event(code="CHEAP", price="100.00")
    insert_event(code="MID", price="499.99")
    insert_event(code="DEAR", price="900.00")

    assert sorted(search(client, user, min_price="499.99")) == ["DEAR", "MID"]
    assert sorted(search(client, user, max_price="499.99")) == ["CHEAP", "MID"]
    assert search(client, user, min_price="100.01", max_price="899.99") == ["MID"]


def test_a_negative_price_filter_is_a_422(client, user):
    response = client.get("/api/events/search", params={"min_price": "-1"}, headers=user)

    assert response.status_code == 422


@pytest.mark.parametrize("blank", ["", "   "], ids=["empty", "spaces"])
def test_blank_filters_are_ignored(client, user, blank):
    insert_event(code="A")
    names = ["name", "venue", "city", "category", "date_from", "date_to", "min_price", "max_price"]

    assert search(client, user, **dict.fromkeys(names, blank)) == ["A"]


def test_search_needs_a_login(client):
    assert client.get("/api/events/search").status_code == 401


@pytest.mark.parametrize("field", ["name", "venue", "city"])
def test_unstorable_characters_in_a_search_are_a_422(client, user, field):
    response = client.get("/api/events/search", params={field: "a\x00b"}, headers=user)

    assert response.status_code == 422


# A zero written with a huge exponent passes validation but PostgreSQL cannot read it.
@pytest.mark.parametrize("field, found", [("min_price", ["A"]), ("max_price", [])])
def test_a_zero_price_with_a_huge_exponent_is_just_zero(client, user, field, found):
    insert_event(code="A")

    assert search(client, user, **{field: "0E-20000"}) == found
