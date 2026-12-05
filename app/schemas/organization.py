from datetime import datetime
from uuid import UUID
from typing import Literal

from pydantic import BaseModel,ConfigDict,Field,EmailStr

class OrganizationCreate(BaseModel):
    model_config=ConfigDict(extra="forbid")

    name:str=Field(min_length=2,max_length=150)
    slug:str=Field(
        min_length=3,
        max_length=50,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
    )

class OrganizationResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    name:str
    slug:str
    created_at:datetime

class MembershipResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    user_id:UUID
    organization_id:UUID
    role:Literal["admin","agent","customer"]
    created_at:datetime


class AgentAddRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")

    email:EmailStr

class MembershipRoleUpdate(BaseModel):
    model_config=ConfigDict(extra="forbid")

    role:Literal["admin","agent"]

class CustomerAddRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    email:EmailStr


class OrganizationMemberResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    user_id:UUID
    organization_id:UUID
    role:Literal["admin","agent","customer"]
    created_at:datetime

    name:str
    email:EmailStr
    is_active:bool

class PublicOrganizationResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    name:str
    slug:str
    description:str|None
    logo_url:str |None

class OrganizationPublicDetailsResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    name:str
    slug:str
    description:str|None
    logo_url:str|None
    created_at:datetime

class OrganizationSettingsUpdate(BaseModel):
    model_config=ConfigDict(extra="forbid")

    is_public:bool|None=None
    support_enabled:bool|None=None
    description:str|None=Field(default=None,max_length=2000)
    logo_url:str|None=Field(default=None,max_length=500)


class OrganizationSettingsResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    name:str
    slug:str
    is_public:bool
    support_enabled:bool
    description:str|None
    logo_url:str|None
    created_at:datetime

class MyWorkspaceResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    organization_id:UUID
    organization_name:str
    organization_slug:str
    role:str




