from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url


class Settings(BaseSettings):
    """Configuration from environment variables, falling back to backend/.env."""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).parent.parent / ".env",
        # Validation errors would otherwise echo the password and the JWT secret.
        hide_input_in_errors=True,
    )

    database_url: str
    test_database_url: str = ""
    # A short HMAC key can be brute-forced from any issued token, so refuse to start with one.
    jwt_secret: str = Field(min_length=32)
    token_minutes: int = 60
    cors_origins: str = "http://localhost:5173"

    @field_validator("database_url", "test_database_url")
    @classmethod
    def url_must_be_safe_to_use(cls, url: str) -> str:
        # Neon hands out postgres:// or postgresql://, which SQLAlchemy would not run on psycopg 3.
        for scheme in ("postgres://", "postgresql://"):
            if url.startswith(scheme):
                url = "postgresql+psycopg://" + url.removeprefix(scheme)
        # An unencoded "@" moves part of the password into the host name, which errors print.
        if url.count("@") > 1:
            raise ValueError("URL-encode special characters in the password (@ is %40)")
        if url:
            try:
                make_url(url)
            except Exception:
                raise ValueError("not a valid database URL") from None
        return url

    @field_validator("cors_origins")
    @classmethod
    def origins_must_match_what_browsers_send(cls, origins: str) -> str:
        # A browser's Origin header never ends in "/".
        cleaned = (origin.strip().rstrip("/") for origin in origins.split(","))
        return ",".join(origin for origin in cleaned if origin)


@lru_cache
def get_settings() -> Settings:
    return Settings()
