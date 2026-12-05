from datetime import datetime
from uuid import UUID
from typing import Literal
from pydantic import BaseModel,ConfigDict,Field

class TicketCreate(BaseModel):

    model_config=ConfigDict(extra="forbid")

    subject:str=Field(
        min_length=5,
        max_length=200
    )

    description:str=Field(
        min_length=10
    )

    priority:Literal[ 
        "low",
        "medium",
        "high",
        "critical"
    ]="medium"

class TicketUpdate(BaseModel):

    model_config=ConfigDict(extra="forbid")

    subject:str|None=Field(
        default=None,
        min_length=5,
        max_length=200
    )

    description:str|None=Field(
        default=None,
        min_length=10,
        max_length=10000
    )

    priority: Literal[ 
        "low",
        "medium",
        "high",
        "critical"
    ] | None=None

class TicketResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    organization_id:UUID
    created_by:UUID
    assigned_to:UUID|None
    subject:str
    description:str
    category:str|None
    priority:str
    sentiment:str|None
    status:str
    created_at:datetime
    updated_at:datetime

class TicketAssignRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")

    agent_id:UUID

class TicketStatusUpdate(BaseModel):
    model_config=ConfigDict(extra="forbid")

    status:Literal[
        "open",
        "in_progress",
        "waiting_for_customer",
        "resolved",
        "closed"
    ]


