from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.membership import Membership
from app.models.user import User
from app.models.organization import Organization

class MembershipRepository:
    def __init__(self,db:Session):
        self.db=db

    def get_membership(
            self,
            user_id:UUID,
            organization_id:UUID
    ):
        statement=select(Membership).where(
            Membership.user_id==user_id,
            Membership.organization_id==organization_id
        )

        return self.db.scalar(statement)

    def create(self,membership:Membership):
        self.db.add(membership)
        self.db.flush()
        return membership

    def get_agents_by_organization(self,organization_id):
        statement=(select(User)
                   .join(Membership,Membership.user_id==User.id)
                   .where(
                       Membership.organization_id==organization_id,
                       Membership.role=="agent",
                       User.is_active==True
                   )
                   .order_by(User.name)
                   )

        return self.db.scalars(statement).all()

    def get_members_by_organization(self, organization_id):
        statement = (
        select(Membership, User)
        .join(User, Membership.user_id == User.id)
        .where(Membership.organization_id == organization_id)
        .order_by(Membership.created_at.asc())
        )

        return self.db.execute(statement).all()

    def get_membership_by_id(self,membership_id,organization_id):
        statement=select(Membership).where(
            Membership.id==membership_id,
            Membership.organization_id==organization_id
        )

        return self.db.scalars(statement).first()

    def get_worksapces_by_user(self,user_id):
        statement=(
            select(Membership,Organization)
            .join(
                Organization,
                Membership.organization_id==Organization.id
            )
            .where(Membership.user_id==user_id)
            .order_by(Organization.name.asc())
        )

        return self.db.execute(statement).all()

    
