from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.database.transaction import transaction
from app.core.security import hash_password,verify_password
from app.core.jwt import create_access_token
from app.core.exceptions import ConflictError,UnauthorizedError

class AuthService:
    def __init__(self,db:Session):
        self.db=db
        self.user_repository=UserRepository(db)

    def register(self,name:str,email:str,password:str):
        if self.user_repository.get_by_email(email):
            raise ConflictError("Email is already registered")


        user=User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            is_active=True
        )

        try:
            with transaction(self.db):
                self.user_repository.create(user)
        except IntegrityError:
            raise ConflictError("Email is already registered")

        self.db.refresh(user)
        return user

    def login(self,email:str,password:str):
        user=self.user_repository.get_by_email(email)

        if not user or not verify_password(password,user.password_hash):
            raise UnauthorizedError("Invalid email or password")

        if not user.is_active:
            raise UnauthorizedError("Account is inactive")

        return create_access_token(str(user.id))



    
