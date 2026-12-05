from datetime import datetime
from uuid import UUID

from pydantic import BaseModel,Field,ConfigDict,EmailStr,field_validator

class UserRegister(BaseModel):
    model_config=ConfigDict(extra="forbid")

    name:str=Field(min_length=2,max_length=100)
    email:EmailStr
    password:str=Field(min_length=8,max_length=128)

    @field_validator("password")
    @classmethod
    def validate_password(cls,value:str)->str:
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain a number")

        if not any(not char.isalnum() and not char.isspace() for char in value):
            raise ValueError("Password must contain a special character")

        if any(char.isspace() for char in value):
            raise ValueError("Password must not contain whitespace")

        return value


class UserLogin(BaseModel):
    model_config=ConfigDict(extra="forbid")

    email:EmailStr
    password:str=Field(min_length=8,max_length=128)

class UserResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    name:str
    email:EmailStr
    is_active:bool
    created_at:datetime

class TokenResponse(BaseModel):
    access_token:str
    token_type:str="bearer"