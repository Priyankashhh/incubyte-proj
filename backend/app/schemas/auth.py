from pydantic import BaseModel, ConfigDict, EmailStr


class RegisterRequest(BaseModel):
    # No role field: an extra "role" in the body is ignored, so nobody can register as admin.
    name: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
