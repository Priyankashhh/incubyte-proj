import pytest
from pydantic import ValidationError

from app.config import Settings

SECRET = "hunter2Secret"
GOOD_URL = f"postgresql+psycopg://u:{SECRET}@localhost:5432/ticketing"


@pytest.mark.parametrize(
    "bad_url",
    [
        f"postgresql+psycopg://u:pw@{SECRET}@localhost/db",  # unencoded @ in the password
        f"postgresql+psycopg://u:pw@localhost:{SECRET}/db",  # password fragment read as the port
        SECRET,  # not a URL at all
    ],
)
def test_unsafe_database_url_is_rejected_without_echoing_it(bad_url):
    with pytest.raises(ValidationError) as error:
        Settings(database_url=bad_url, jwt_secret="x" * 32, _env_file=None)
    assert SECRET not in str(error.value)


def test_validation_errors_do_not_echo_secrets():
    with pytest.raises(ValidationError) as error:
        Settings(database_url=GOOD_URL, jwt_secret=SECRET, _env_file=None)  # secret too short
    assert SECRET not in str(error.value)
