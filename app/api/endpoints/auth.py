from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.services.auth_services import AuthService
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse
)
from app.api.dependencies import get_current_user
from app.models.user import User

router=APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/register",response_model=UserResponse,status_code=201)
def register(user_data:UserRegister,db:Session=Depends(get_db)):
    auth_service=AuthService(db)

    user=auth_service.register(
        name=user_data.name,
        email=str(user_data.email),
        password=user_data.password
    )

    return user

@router.post("/login",response_model=TokenResponse)
def login(user_data:UserLogin,db:Session=Depends(get_db)):
    auth_service=AuthService(db)

    access_token=auth_service.login(
        email=str(user_data.email),
        password=user_data.password
    )

    return{
        "access_token":access_token,
        "token_type":"bearer"
    }

@router.get("/me",response_model=UserResponse)
def get_me(current_user:User=Depends(get_current_user)):
    return current_user