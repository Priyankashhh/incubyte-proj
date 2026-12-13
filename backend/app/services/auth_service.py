from sqlalchemy.orm import Session

from app.models import User
from app.repositories import user_repository
from app.security import hash_password


def register(db: Session, name: str, email: str, password: str) -> User:
    user = User(name=name, email=email, password_hash=hash_password(password))
    user_repository.add(db, user)
    db.commit()
    return user
