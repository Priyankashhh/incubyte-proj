import pytest

from tests.db_guard import unsafe_reason

DEV = "postgresql+psycopg://u:pw@localhost:5432/ticketing"


@pytest.mark.parametrize(
    ("database_url", "test_database_url"),
    [
        (DEV, ""),
        (DEV, DEV),
        (DEV, DEV.replace("localhost", "127.0.0.1")),  # same database, spelled differently
        (DEV, DEV + "_copy"),  # not named as a test database
        (DEV + "_test", DEV.replace("localhost", "127.0.0.1") + "_test"),
    ],
)
def test_refuses_anything_but_a_dedicated_test_database(database_url, test_database_url):
    assert unsafe_reason(database_url, test_database_url) is not None


def test_accepts_a_separate_database_ending_in_test():
    assert unsafe_reason(DEV, DEV + "_test") is None
