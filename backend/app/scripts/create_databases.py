"""Create the app and test databases named in .env, if they do not exist yet.

Usage: uv run python -m app.scripts.create_databases
"""

import psycopg
from psycopg import sql
from sqlalchemy.engine import make_url

from app.config import get_settings


def create_database(url: str) -> None:
    target = make_url(url)
    # CREATE DATABASE has to be issued from another database, outside a transaction.
    with psycopg.connect(
        host=target.host,
        port=target.port,
        user=target.username,
        password=target.password,
        dbname="postgres",
        autocommit=True,
    ) as connection:
        exists = connection.execute(
            "SELECT 1 FROM pg_database WHERE datname = %s", (target.database,)
        ).fetchone()
        if exists:
            print(f"{target.database}: already exists")
            return
        connection.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(target.database)))
        print(f"{target.database}: created")


if __name__ == "__main__":
    settings = get_settings()
    for database_url in (settings.database_url, settings.test_database_url):
        if database_url:
            try:
                create_database(database_url)
            except psycopg.Error as error:
                # The error text is not printed: it can contain parts of the connection URL.
                raise SystemExit(
                    f"Could not reach PostgreSQL ({type(error).__name__}). "
                    "Check that it is running and the URLs in backend/.env."
                ) from None
