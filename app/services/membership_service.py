from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models import Membership
from app.repositories.user_repository import UserRepository
from app.repositories.membership_repository import MembershipRepository
from app.repositories.organization_repository import OrganizationRepository
from app.database.transaction import transaction
from app.core.exceptions import (
    NotFoundError,
    ConflictError,
    BadRequestError
)

class MembershipService:
    def __init__(self,db:Session):
        self.db=db
        self.user_repository=UserRepository(db)
        self.membership_repository=MembershipRepository(db)
        self.organization_repository=OrganizationRepository(db)

    def add_customer(self,organization_id,email:str):
        user=self.user_repository.get_by_email(email)

        if user is None or not user.is_active:
            raise NotFoundError(
                "Active registered user not found"
            )

        existing_membership=self.membership_repository.get_membership(
            user.id,
            organization_id
        )

        if existing_membership:
            raise ConflictError(
                "User is already a member of this organization"
            )

        membership=Membership(
            user_id=user.id,
            organization_id=organization_id,
            role="customer"
        )

        try:
            with transaction(self.db):
                self.membership_repository.create(membership)

        except IntegrityError:
            raise ConflictError(
                "User is already a member of this organization"
            )

        self.db.refresh(membership)
        return membership

    def list_agents(self,organization_id):
        return self.membership_repository.get_agents_by_organization(
            organization_id
        )

    def add_agent(self,organization_id,email):
        user=self.user_repository.get_by_email(email)

        if user is None or not user.is_active:
            raise NotFoundError("Active registered user not found")

        existing_membership=self.membership_repository.get_membership(
            user_id=user.id,
            organization_id=organization_id
        )

        if existing_membership:
            raise ConflictError(
                "User is already a member of this organization"
            )

        membership=Membership(
            user_id=user.id,
            organization_id=organization_id,
            role="agent"
        )

        try:
            with transaction(self.db):
                self.membership_repository.create(membership)

        except IntegrityError:
            raise ConflictError(
                "User is already a memeber of this organization"
            )

        self.db.refresh(membership)

        return user

    def list_members(self,organization_id):
        members= self.membership_repository.get_members_by_organization(
            organization_id
        )

        return [
            {
                "id":membership.id,
                "user_id":membership.user_id,
                "organization_id":membership.organization_id,
                "role":membership.role,
                "created_at":membership.created_at,
                "name":user.name,
                "email":user.email,
                "is_active":user.is_active,
            }
            for membership,user in members
        ]

    def update_member_role(
            self,
            organization_id,
            membership_id,
            actor_id,
            new_role
    ):
        member=self.membership_repository.get_membership_by_id(
            membership_id=membership_id,
            organization_id=organization_id
        )

        if member is None:
            raise NotFoundError("Organization member not found")

        if member.user_id==actor_id:
            raise BadRequestError("You cannot change your own role")

        if member.role=="customer":
            raise BadRequestError(
                "Customer roles cannot be changed through this endpoint"
            )

        if new_role not in {"admin","agent"}:
            raise BadRequestError("Invalid membership role")

        with transaction(self.db):
            member.role=new_role

        self.db.refresh(member)

        return member

    def join_organization(self,organization_id,user_id):
        organization=self.organization_repository.get_by_id(
            organization_id
        )

        if organization is None:
            raise NotFoundError("Organization not found")

        if not organization.support_enabled or not organization.is_public:
            raise NotFoundError("Organization support portal not found")

        existing_membership=self.membership_repository.get_membership(
            user_id=user_id,
            organization_id=organization_id
        )

        if existing_membership:
            raise ConflictError("You are already a member of this organization")

        membership=Membership(
            user_id=user_id,
            organization_id=organization_id,
            role="customer"
        )


        try:
            with transaction(self.db):
                self.membership_repository.create(membership)

        except IntegrityError:
            raise ConflictError("You are already a memberof this organization")

        self.db.refresh(membership)

        return membership

    def list_my_wokspaces(self,user_id):
        workspaces=self.membership_repository.get_worksapces_by_user(
            user_id
        )

        return [
            {
                "organization_id":membership.organization_id,
                "organization_name":organization.name,
                "organization_slug":organization.slug,
                "role":membership.role,
            }
            for membership,organization in workspaces
        ]
