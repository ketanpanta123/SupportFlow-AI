
from uuid import UUID

from collections.abc import Callable

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.jwt import decode_access_token
from app.models import User,Membership
from app.repositories.user_repository import UserRepository
from app.repositories.membership_repository import MembershipRepository


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is None:
        raise credentials_exception

    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = UUID(payload["sub"])

    except (jwt.InvalidTokenError, ValueError, KeyError):
        raise credentials_exception

    user_repository = UserRepository(db)
    user = user_repository.get_by_id(user_id)

    if user is None or not user.is_active:
        raise credentials_exception

    return user


def get_current_membership(
        organization_id:UUID,
        current_user:User=Depends(get_current_user),
        db:Session=Depends(get_db)
):
    membership_repository=MembershipRepository(db)
    membership=membership_repository.get_membership(
        current_user.id,
        organization_id
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this organization"
        )
    return membership

def require_roles(*allowed_roles:str)->Callable:
    def role_checker(membership:Membership=Depends(get_current_membership)):
        if membership.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to perform this action"
            )
        return membership
    return role_checker