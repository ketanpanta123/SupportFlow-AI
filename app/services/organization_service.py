from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models import Organization,Membership

from app.repositories.organization_repository import OrganizationRepository

from app.database.transaction import transaction
from app.core.exceptions import BadRequestError,ConflictError,NotFoundError


class OrganizationService:
    def __init__(self,db):
        self.db=db
        self.organization_repository=OrganizationRepository(db)

    def create_organization(self,name:str,slug:str,creator_id):
        if not name:
            raise BadRequestError("Organization name cannot be empty")

        if not slug :
            raise BadRequestError("Organization slug cannot be empty")

        existing_orgnanization=self.organization_repository.get_by_slug(slug)

        if existing_orgnanization:
            raise ConflictError("Organization slug already exists")

        try:
            with transaction(self.db):
                organization=Organization(
                    name=name,
                    slug=slug
                )

                self.organization_repository.create(organization)

                membership=Membership(
                    user_id=creator_id,
                    organization_id=organization.id,
                    role="admin"
                )

                self.db.add(membership)
                self.db.flush()

        except IntegrityError:
            raise ConflictError("Organization slug already exists")

        self.db.refresh(organization)

        return organization

    def list_public_organizations(self,search:str|None=None):
        return self.organization_repository.get_public_organizations(
            search
        )

    def get_public_organization(self,slug:str):
        organization=self.organization_repository.get_support_organization_by_slug(
            slug
        )

        if organization is None:
            raise NotFoundError("Organization support portal not found")

        return organization


    def update_organization_settings(
            self,organization_id,settings:dict):
        organization=self.organization_repository.get_by_id(
            organization_id
        )

        if organization is None:
            raise NotFoundError("Organization not found")

        allowed_fields={
            "is_public",
            "support_enabled",
            "description",
            "logo_url"
        }

        for field,value in settings.items():
            if field not in allowed_fields:
                raise BadRequestError("Invalid organization setting")

        with transaction(self.db):
            for field,value in settings.items():
                setattr(organization,field,value)

            self.db.flush()

        self.db.refresh(organization)

        return organization
    

