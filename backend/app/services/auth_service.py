from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import EmailAlreadyRegistered
from app.models import User
from app.repositories import user_repository
from app.security import hash_password


def register(db: Session, name: str, email: str, password: str) -> User:
    user = User(name=name, email=email, password_hash=hash_password(password))
    user_repository.add(db, user)
    try:
        db.commit()
    except IntegrityError:
        # The unique constraint decides, so two simultaneous sign-ups cannot both succeed.
        raise EmailAlreadyRegistered from None
    return user
