from sqlalchemy.engine import make_url


def unsafe_reason(database_url: str, test_database_url: str) -> str | None:
    """Why the tests must not run against test_database_url, or None if they may."""
    if not test_database_url:
        return "TEST_DATABASE_URL must be set"
    # Compare database names: the same database can be reached through differently spelled URLs.
    test_name = make_url(test_database_url).database or ""
    if not test_name.endswith("_test"):
        return "The TEST_DATABASE_URL database name must end in _test"
    if test_name == make_url(database_url).database:
        return "TEST_DATABASE_URL and DATABASE_URL must name different databases"
    return None
