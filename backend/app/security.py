from datetime import UTC, datetime, timedelta

import bcrypt
import jwt

from app.config import get_settings

ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    # bcrypt raises above 72 bytes, and no stored password is that long.
    # surrogatepass: odd input must fail the comparison, not raise.
    encoded = password.encode(errors="surrogatepass")
    return len(encoded) <= 72 and bcrypt.checkpw(encoded, password_hash.encode())


def create_token(user_id: int) -> str:
    now = datetime.now(UTC)
    expires = now + timedelta(minutes=get_settings().token_minutes)
    claims = {"sub": str(user_id), "iat": now, "exp": expires}
    return jwt.encode(claims, get_settings().jwt_secret, algorithm=ALGORITHM)
