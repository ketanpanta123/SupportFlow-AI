from uuid import UUID
from fastapi import APIRouter,Depends,Query
from sqlalchemy.orm import Session
from typing import Literal


from app.api.dependencies import get_current_membership,require_roles
from app.database.connection import get_db
from app.models import Membership,User
from app.schemas.ticket import TicketResponse,TicketCreate,TicketAssignRequest,TicketStatusUpdate
from app.services.ticket_services import TicketService
from app.schemas.comment import CommentCreate,CommentResponse
from app.schemas.ticket_history import TicketHistoryResponse


router=APIRouter(
    prefix="/organizations/{organization_id}/tickets",
    tags=["Tickets"]
)

@router.get("",response_model=list[TicketResponse])
def list_tickets(
    organization_id:UUID,
    membership:Membership=Depends(get_current_membership),
    db:Session=Depends(get_db),
    limit:int=Query(default=50,ge=1,le=100),
    offset:int=Query(default=0,ge=0),
    status:Literal[
        "open",
        "in_progress",
        "waiting_for_customer",
        "resolved",
        "closed"
    ] | None=None,
    priority:Literal[
        "low",
        "medium",
        "high",
        "critical"
    ] | None=None,
    category:str|None=Query(default=None,min_length=1,max_length=100),
    assigned_to:UUID|None=None,
    search:str|None=Query(default=None,min_length=1,max_length=100),
):
    service=TicketService(db)

    return service.get_organization_tickets(
        organization_id=organization_id,
        user_id=membership.user_id,
        role=membership.role,
        limit=limit,
        offset=offset,
        status=status,
        priority=priority,
        category=category,
        assigned_to=assigned_to,
        search=search
    )


@router.get("/{ticket_id}",response_model=TicketResponse)
def get_ticket(
    organization_id:UUID,
    ticket_id:UUID,
    membership:Membership=Depends(get_current_membership),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.get_ticket(
        ticket_id,
        organization_id,
        membership.user_id,
        membership.role
    )

@router.post("",response_model=TicketResponse,status_code=201)
def create_ticket(
    organization_id:UUID,
    ticket_data:TicketCreate,
    membership:Membership=Depends(
        require_roles("customer","admin")
    ),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.create_ticket(
        organization_id=organization_id,
        created_by=membership.user_id,
        subject=ticket_data.subject,
        description=ticket_data.description,
        priority=ticket_data.priority
    )

@router.patch("/{ticket_id}/assign",response_model=TicketResponse)
def assign_ticket(
    organization_id:UUID,
    ticket_id:UUID,
    assignment_data:TicketAssignRequest,
    membership:Membership=Depends(
        require_roles("admin")
    ),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.assign_ticket(
        ticket_id=ticket_id,
        organization_id=organization_id,
        agent_id=assignment_data.agent_id,
        actor_id=membership.user_id
    )

@router.patch("/{ticket_id}/status",response_model=TicketResponse)
def update_ticket_status(
    organization_id:UUID,
    ticket_id:UUID,
    status_data:TicketStatusUpdate,
    membership:Membership=Depends(require_roles("admin","agent")),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.update_ticket_status(
        ticket_id,
        organization_id,
        status_data.status,
        membership.user_id
    )

@router.post("/{ticket_id}/comment",response_model=CommentResponse,status_code=201)
def add_public_comment(
    organization_id:UUID,
    ticket_id:UUID,
    comment_data:CommentCreate,
    membership:Membership=Depends(require_roles("customer","agent","admin")),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.add_comment(
        ticket_id,
        organization_id,
        membership.user_id,
        membership.role,
        comment_data.message,
        is_internal=False
    )

@router.post("/{ticket_id}/internal-notes",response_model=CommentResponse,status_code=201)
def add_internal_note(
    organization_id:UUID,
    ticket_id:UUID,
    comment_data:CommentCreate,
    membership:Membership=Depends(
        require_roles("admin","agent")
    ),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.add_comment(
        ticket_id,
        organization_id,
        membership.user_id,
        membership.role,
        comment_data.message,
        is_internal=True
    )

@router.get("/{ticket_id}/comments",response_model=list[CommentResponse])
def list_comments(
    organization_id:UUID,
    ticket_id:UUID,
    membership:Membership=Depends(require_roles("customer","agent","admin")),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.list_comments(
        ticket_id,
        organization_id,
        membership.user_id,
        membership.role
    )

@router.get("/{ticket_id}/history",response_model=list[TicketHistoryResponse])
def list_ticket_history(
    organization_id:UUID,
    ticket_id:UUID,
    membership:Membership=Depends(require_roles("admin","agent")),
    db:Session=Depends(get_db)
):
    service=TicketService(db)

    return service.list_ticket_history(
        ticket_id,
        organization_id,
        membership.user_id,
        membership.role
    )

