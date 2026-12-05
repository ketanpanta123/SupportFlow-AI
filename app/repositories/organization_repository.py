from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Organization

class OrganizationRepository:
    def __init__(self,db:Session):
        self.db=db

    def get_by_slug(self,slug:str):
        statement=select(Organization).where(
            Organization.slug==slug
        )

        return self.db.scalars(statement).first()

    def get_by_id(self,organization_id):
        return self.db.get(Organization,organization_id)

    def create(self,organization:Organization):
        self.db.add(organization)
        self.db.flush()

        return organization

    def get_public_organizations(self,search:str|None=None):
        statement=select(Organization).where(
            Organization.is_public.is_(True),
            Organization.support_enabled.is_(True)
        )

        if search:
            statement=statement.where(
                Organization.name.ilike(f"%{search.strip()}%")
            )

        statement=statement.order_by(
            Organization.name.asc()
        )

        return self.db.scalars(statement).all()

    def get_support_organization_by_slug(self,slug:str):
        statement=select(Organization).where(
            Organization.slug==slug,
            Organization.is_public.is_(True),
            Organization.support_enabled.is_(True)
        )

        return self.db.scalars(statement).first()

        