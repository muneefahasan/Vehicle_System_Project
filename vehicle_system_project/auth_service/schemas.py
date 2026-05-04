from pydantic import BaseModel, EmailStr
from uuid import UUID
from typing import Literal, Optional

# Model for creating a new user (for DMT admin)
class UserCreate(BaseModel):
    nic: str
    password: str
    role: Literal['public', 'police', 'dmt'] # Ensures role is one of these

# Model for the login form
class UserLogin(BaseModel):
    nic: str
    password: str

# Model for what the API returns (hides password)
class UserResponse(BaseModel):
    nic: str
    role: str
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

    class Config:
        from_attributes = True # Changed from orm_mode

# Model for updating user profile
class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    password: Optional[str] = None # Allow password change too


# Model for the token
class Token(BaseModel):
    access_token: str
    token_type: str