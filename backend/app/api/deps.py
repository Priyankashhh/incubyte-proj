from typing import Annotated

from fastapi import Depends, Path
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import NotAdmin
from app.models import User
from app.services import auth_service

# Database ids are 32-bit integers; anything larger would crash the query.
RowId = Annotated[int, Path(ge=1, le=2**31 - 1)]

# auto_error=False so a missing token gets the same 401 as a bad one.
bearer = HTTPBearer(auto_error=False)


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    return auth_service.user_from_token(db, credentials.credentials if credentials else None)


def require_admin(user: Annotated[User, Depends(current_user)]) -> User:
    if user.role != "admin":
        raise NotAdmin
    return user
