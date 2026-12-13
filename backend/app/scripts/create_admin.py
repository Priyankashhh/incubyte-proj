"""Create an admin account. Public registration can never do this.

Usage: uv run python -m app.scripts.create_admin EMAIL NAME
The password is prompted for, so it does not end up in the shell history.
"""

import argparse
import getpass

from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.database import SessionLocal, engine
from app.errors import EmailAlreadyRegistered
from app.models import Base
from app.schemas.auth import RegisterRequest
from app.services import auth_service


def create_admin(db: Session, name: str, email: str, password: str) -> None:
    valid = RegisterRequest(name=name, email=email, password=password)
    auth_service.register(db, valid.name, valid.email, valid.password, role="admin")


def main() -> None:
    parser = argparse.ArgumentParser(description="Create an admin account")
    parser.add_argument("email")
    parser.add_argument("name")
    args = parser.parse_args()
    password = getpass.getpass("Password: ")
    Base.metadata.create_all(engine)
    try:
        with SessionLocal() as db:
            create_admin(db, args.name, args.email, password)
    except ValidationError as error:
        # Messages only: the full error text includes the password.
        raise SystemExit("; ".join(e["msg"] for e in error.errors())) from None
    except EmailAlreadyRegistered as error:
        raise SystemExit(error.detail) from None
    print(f"Admin created: {args.email}")


if __name__ == "__main__":
    main()
