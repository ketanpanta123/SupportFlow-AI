from uuid import UUID
from fastapi import APIRouter,Depends,Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_membership,require_roles,get_current_user
from app.models import Membership,User
from app.schemas.organization import MembershipResponse
from app.schemas.membership import CustomerAddRequest
from app.schemas.auth import UserResponse
from app.services.membership_service import MembershipService
from app.database.connection import get_db
from app.schemas.organization import OrganizationCreate,OrganizationResponse,AgentAddRequest
from app.services.organization_service import OrganizationService
from app.schemas.organization import (
    MembershipResponse,
    MembershipRoleUpdate,
    OrganizationMemberResponse,
    PublicOrganizationResponse,
    OrganizationPublicDetailsResponse,
    OrganizationSettingsUpdate,
    OrganizationSettingsResponse,
    MyWorkspaceResponse
)


router=APIRouter(
    prefix="/organizations",
    tags=["organization"]
)

@router.get("/{organization_id}/membership/me",response_model=MembershipResponse)
def get_my_membership(
    organization_id:UUID,
    membership:Membership=Depends(get_current_membership)
):
    return membership

@router.post("/{organization_id}/customers",response_model=MembershipResponse,status_code=201)
def add_customer(
    organization_id:UUID,
    customer_data:CustomerAddRequest,
    membership:Membership=Depends(require_roles("admin")),
    db:Session=Depends(get_db)
):
    service=MembershipService(db)

    return service.add_customer(
        organization_id,
        str(customer_data.email)
    )

@router.get("/{organization_id}/agents",response_model=list[UserResponse])
def list_agents(
    organization_id:UUID,
    membership:Membership=Depends(require_roles("admin")),
    db:Session=Depends(get_db)
):
    service=MembershipService(db)

    return service.list_agents(organization_id)

@router.post("",response_model=OrganizationResponse,status_code=201)
def create_organization(
    organization_data:OrganizationCreate,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user)
):
    organization_service=OrganizationService(db)

    organization=organization_service.create_organization(
        name=organization_data.name,
        slug=organization_data.slug,
        creator_id=current_user.id
    )

    return organization

@router.post("/{organization_id}/agents",response_model=UserResponse,status_code=201)
def add_agent(
    organization_id:UUID,
    agent_data:AgentAddRequest,
    db:Session=Depends(get_db),
    membership:Membership=Depends(require_roles("admin")),
    current_user:User=Depends(get_current_user)
):
    membership_service=MembershipService(db)

    agent=membership_service.add_agent(
        organization_id=organization_id,
        email=agent_data.email
    )

    return agent

@router.get("/{organization_id}/members",response_model=list[OrganizationMemberResponse])
def list_organzation_members(
    organization_id:UUID,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin","agent"))
):
    membership_service=MembershipService(db)

    return membership_service.list_members(organization_id)


@router.patch("/{organization_id}/members/{membership_id}/role",
              response_model=MembershipResponse)
def update_member_role(
    organization_id:UUID,
    membership_id:UUID,
    role_data:MembershipRoleUpdate,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership=Depends(require_roles("admin"))
):
    membership_service=MembershipService(db)

    return membership_service.update_member_role(
        organization_id=organization_id,
        membership_id=membership_id,
        actor_id=current_user.id,
        new_role=role_data.role
    )

@router.get("/public",response_model=list[PublicOrganizationResponse])
def list_public_organizations(
    search:str|None=Query(default=None,max_length=150),
    db:Session=Depends(get_db)
):
    service=OrganizationService(db)

    return service.list_public_organizations(search)

@router.get("/public/{slug}",response_model=OrganizationPublicDetailsResponse)
def get_public_organization(
    slug:str,
    db:Session=Depends(get_db)
):
    service=OrganizationService(db)

    return service.get_public_organization(slug)

@router.post("/{organization_id}/join",
             response_model=MembershipResponse,
             status_code=201)
def join_organization(
    organization_id:UUID,
    current_user:User=Depends(get_current_user),
    db:Session=Depends(get_db)
):
    service=MembershipService(db)

    return service.join_organization(
        organization_id=organization_id,
        user_id=current_user.id
    )

@router.patch("/{organization_id}/settings",
              response_model=OrganizationSettingsResponse)
def update_organization_settings(
    organization_id:UUID,
    settings_data:OrganizationSettingsUpdate,
    db:Session=Depends(get_db),
    membership:Membership=Depends(require_roles("admin"))
):
    service=OrganizationService(db)

    settings=settings_data.model_dump(exclude_unset=True)

    return service.update_organization_settings(
        organization_id=organization_id,
        settings=settings
    )

@router.get("/mine",response_model=list[MyWorkspaceResponse])
def get_my_workspaces(
    current_user:User=Depends(get_current_user),
    db:Session=Depends(get_db)
):
    service=MembershipService(db)

    return service.list_my_wokspaces(current_user.id)





