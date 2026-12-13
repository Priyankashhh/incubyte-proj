from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    StringConstraints,
)

# EmailStr already trims surrounding spaces.
Email = Annotated[EmailStr, AfterValidator(str.lower)]


def password_fits_bcrypt(password: str) -> str:
    # bcrypt's 72 limit counts bytes, not characters.
    if not 8 <= len(password.encode()) <= 72:
        raise ValueError("Password must be 8 to 72 bytes long")
    return password


Name = Annotated[
    str,
    # PostgreSQL cannot store NUL characters.
    StringConstraints(strip_whitespace=True, min_length=1, max_length=100, pattern=r"^[^\x00]*$"),
]
Password = Annotated[str, AfterValidator(password_fits_bcrypt)]


class RegisterRequest(BaseModel):
    # No role field: an extra "role" in the body is ignored, so nobody can register as admin.
    name: Name
    email: Email
    password: Password


class LoginRequest(BaseModel):
    email: Email
    # No length rules here: a wrong password is just a 401.
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
