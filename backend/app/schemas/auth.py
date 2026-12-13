from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr

# EmailStr already trims surrounding spaces.
Email = Annotated[EmailStr, AfterValidator(str.lower)]


class RegisterRequest(BaseModel):
    # No role field: an extra "role" in the body is ignored, so nobody can register as admin.
    name: str
    email: Email
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
