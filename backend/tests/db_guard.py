def unsafe_reason(database_url: str, test_database_url: str) -> str | None:
    """Why the tests must not run against test_database_url, or None if they may."""
    if not test_database_url or test_database_url == database_url:
        return "TEST_DATABASE_URL must be set and differ from DATABASE_URL"
    return None
