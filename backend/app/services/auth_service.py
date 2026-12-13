from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import EmailAlreadyRegistered, InvalidCredentials, NotAuthenticated
from app.models import User
from app.repositories import user_repository
from app.security import create_token, hash_password, user_id_from_token, verify_password


def register(db: Session, name: str, email: str, password: str, role: str = "user") -> User:
    # The API never passes a role; only the create_admin script does.
    password_hash = hash_password(password)
    user = User(name=name, email=email, password_hash=password_hash, role=role)
    user_repository.add(db, user)
    try:
        db.commit()
    except IntegrityError:
        # The unique constraint decides, so two simultaneous sign-ups cannot both succeed.
        raise EmailAlreadyRegistered from None
    return user


def login(db: Session, email: str, password: str) -> tuple[str, str]:
    """Returns (token, role)."""
    user = user_repository.get_by_email(db, email)
    db.close()  # frees the connection before the slow password check
    if user is None or not verify_password(password, user.password_hash):
        raise InvalidCredentials
    return create_token(user.id), user.role


def user_from_token(db: Session, token: str | None) -> User:
    user_id = user_id_from_token(token) if token else None
    # Loaded on every request, so deleted users and role changes take effect immediately.
    user = user_repository.get_by_id(db, user_id) if user_id else None
    # A request must not hold a connection while it waits for its next thread: enough of
    # them empty the pool and every request stalls. close() returns it; loaded values stay.
    db.close()
    if user is None:
        raise NotAuthenticated
    return user
