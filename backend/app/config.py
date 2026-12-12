from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration from environment variables, falling back to backend/.env."""

    model_config = SettingsConfigDict(env_file=Path(__file__).parent.parent / ".env")

    database_url: str
    test_database_url: str = ""
    # A short HMAC key can be brute-forced from any issued token, so refuse to start with one.
    jwt_secret: str = Field(min_length=32)
    token_minutes: int = 60
    cors_origins: str = "http://localhost:5173"


@lru_cache
def get_settings() -> Settings:
    return Settings()
