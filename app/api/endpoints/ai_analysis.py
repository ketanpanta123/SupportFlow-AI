from uuid import UUID

from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.api.dependencies import (
    get_current_user,
    get_current_membership,
    require_roles
)

from app.core.exceptions import (
    BadRequestError,
    NotFoundError,
    ConflictError
)

from app.models import User,Membership
from app.services.ticket_services import TicketService
from app.services.ai_analysis_service import AIAnalysisService
from app.schemas.ai_analysis import AIAnalysisResponse,AIAnalysisReview

router=APIRouter(
    prefix="/organizations/{organization_id}/tickets/{ticket_id}/ai-analysis",
    tags=["AI Analysis"]
)

@router.get("",response_model=AIAnalysisResponse)
def get_ticket_ai_analysis(
    organization_id:UUID,
    ticket_id:UUID,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin","agent"))
):

    ticket_service=TicketService(db)

    ticket=ticket_service.ticket_repository.get_by_id_for_organization(
        ticket_id=ticket_id,
        organization_id=organization_id
    )

    if ticket is None:
        raise NotFoundError("Ticket not found")

    ai_service=AIAnalysisService(db)

    analysis=ai_service.get_analysis(ticket.id)

    if analysis is None:
        raise NotFoundError("AI Analysis not found")

    return analysis


@router.post("/retry",response_model=AIAnalysisResponse)
def retry_ticket_ai_analysis(
    organization_id:UUID,
    ticket_id:UUID,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin","agent"))
):
    ticket_service=TicketService(db)

    ticket=ticket_service.ticket_repository.get_by_id_for_organization(
        ticket_id=ticket_id,
        organization_id=organization_id
    )

    if ticket is None:
        raise NotFoundError("Ticket not found")

    ai_service=AIAnalysisService(db)

    return ai_service.retry_ticket_analysis(ticket)

@router.patch("/review",response_model=AIAnalysisResponse)
def review_ticket_ai_analysis(
    organization_id:UUID,
    ticket_id:UUID,
    review_data:AIAnalysisReview,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin","agent"))
):
    ticket_service=TicketService(db)

    ticket=ticket_service.ticket_repository.get_by_id_for_organization(
        ticket_id=ticket_id,
        organization_id=organization_id
    )

    if ticket is None:
        raise NotFoundError("Ticket not found")

    ai_service=AIAnalysisService(db)

    analysis=ai_service.get_analysis(ticket.id)

    if analysis is None:
        raise NotFoundError("AI analysis not found")

    return ai_service.review_analysis(
        analysis=analysis,
        draft_reply=review_data.draft_reply
    )

@router.get("/status")
def get_ai_analysis_status(
    organization_id:UUID,
    ticket_id:UUID,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin","agent"))
):
    ticket_service=TicketService(db)

    ticket=ticket_service.ticket_repository.get_by_id_for_organization(
        ticket_id=ticket_id,
        organization_id=organization_id
    )

    if ticket is None:
        raise NotFoundError("Ticket not found")

    ai_service=AIAnalysisService(db)
    analysis=ai_service.get_analysis(ticket.id)

    if analysis is None:
        raise NotFoundError("AI Analysis not found")

    return{
        "status":analysis.status,
        "error_message":analysis.error_message,
        "attempt_count":analysis.attempt_count
    }

