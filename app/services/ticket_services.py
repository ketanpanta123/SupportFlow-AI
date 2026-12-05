from sqlalchemy.orm import Session
from uuid import UUID

import logging

from app.services.ai_analysis_service import AIAnalysisService
logger=logging.getLogger(__name__)

from app.models import Ticket,TicketHistory
from app.repositories.membership_repository import MembershipRepository
from app.repositories.ticket_history_repository import TicketHistoryRepository
from app.repositories.ticket_repository import TicketRepository
from app.database.transaction import transaction
from app.core.exceptions import BadRequestError,NotFoundError,ForbiddenError
from app.models import Comment
from app.repositories.comment_repository import CommentRepository

class TicketService:
    def __init__(self,db:Session):
        self.db=db
        self.ticket_repository=TicketRepository(db)
        self.membership_repository=MembershipRepository(db)
        self.history_repository=TicketHistoryRepository(db)
        self.comment_repository=CommentRepository(db)

    def get_ticket(
            self,
            ticket_id:UUID,
            organization_id:UUID,
            user_id:UUID,
            role:str
            ):
        created_by=user_id if role == "customer" else None
        ticket=self.ticket_repository.get_by_id_for_organization(ticket_id,organization_id,created_by)

        if not ticket:
            raise NotFoundError("Ticket not found")
        return ticket

    def get_organization_tickets(
            self,
            organization_id:UUID,
            user_id:UUID,
            role:str,
            limit:int=50,
            offset:int=0,
            status:str=None,
            priority:str=None,
            category:str=None,
            assigned_to:UUID=None,
            search:str=None
            ):
        customer_filter=user_id if role=="customer" else None
        return self.ticket_repository.get_by_organization(
            organization_id=organization_id,
            created_by=customer_filter,
            limit=limit,
            offset=offset,
            status=status,
            priority=priority,
            category=category,
            assigned_to=assigned_to,
            search=search
            )

    def create_ticket(
    self,
    organization_id,
    created_by,
    subject,
    description,
    priority="medium"
    ):
        if not subject.strip():
            raise BadRequestError("Ticket subject cannot be empty")

        if not description.strip():
            raise BadRequestError("Ticket description cannot be empty")

        allowed_priorities={"low","medium","high","critical"}

        if priority not in allowed_priorities:
            raise BadRequestError("invalid ticket priority")

        with transaction(self.db):
            ticket = Ticket(
                organization_id=organization_id,
                created_by=created_by,
                subject=subject.strip(),
                description=description.strip(),
                priority=priority,
                status="open"
            )

            self.ticket_repository.create(ticket)

        self.db.refresh(ticket)

        try:
            ai_service=AIAnalysisService(self.db)
            ai_service.analyze_and_save(ticket)
        except Exception:
            logger.exception(
                "AI analysis failed for ticket %s",ticket.id
            )

        return ticket


    def assign_ticket(
            self,
            ticket_id,
            organization_id,
            agent_id,
            actor_id
    ):
        ticket=self.ticket_repository.get_by_id_for_organization(
            ticket_id,
            organization_id
        )

        if ticket is None:
            raise NotFoundError("Ticket not found")

        agent_membership=self.membership_repository.get_membership(
            agent_id,
            organization_id
        )

        if agent_membership is None:
            raise NotFoundError("Agent is not a member of this organization")

        if agent_membership.role !="agent":
            raise BadRequestError("Selected user is not an agent")

        if not agent_membership.user.is_active:
            raise BadRequestError("Selected agent is not active")

        old_agent=ticket.assigned_to

        with transaction(self.db):
            ticket.assigned_to=agent_id

            history=TicketHistory(
                ticket_id=ticket.id,
                actor_id=actor_id,
                action="assigned",
                old_value=str(old_agent) if old_agent else None,
                new_value=str(agent_id)
            )

            self.history_repository.create(history)

        self.db.refresh(ticket)

        return ticket

    def update_ticket_status(
        self,
        ticket_id,
        organization_id,
        new_status,
        actor_id
    ):
        ticket=self.ticket_repository.get_by_id_for_organization(
            ticket_id,
            organization_id
        )

        if ticket is None:
            raise NotFoundError("Ticket not found")

        allowed_transitions={
            "open":{"in_progress","waiting_for_customer"},
            "in_progress":{"waiting_for_customer","resolved"},
            "waiting_for_customer":{"in_progress","resolved"},
            "resolved":{"closed","open"},
            "closed":{"open"}
        }

        old_status=ticket.status

        if new_status==old_status:
            raise BadRequestError("Ticket already has this state")

        if new_status not in allowed_transitions.get(old_status,set()):
            raise BadRequestError(
                f"Cannot change ticket status from {old_status} to {new_status}"
            )

        with transaction(self.db):
            ticket.status=new_status

            history=TicketHistory(
                ticket_id=ticket.id,
                actor_id=actor_id,
                action="status changed",
                old_value=old_status,
                new_value=new_status
            )

            self.history_repository.create(history)

        self.db.refresh(ticket)

        return ticket

    def add_comment(
            self,
            ticket_id,
            organization_id,
            user_id,
            role,
            message,
            is_internal=False
    ):
        ticket=self.ticket_repository.get_by_id_for_organization(
            ticket_id,
            organization_id,
            created_by=user_id if role=="customer" else None
        )

        if ticket is None:
            raise NotFoundError("Ticket not found")

        if not message.strip():
            raise BadRequestError("Comment cannot be empty")

        if is_internal and role not in {"admin","agent"}:
            raise ForbiddenError("You cannot create internal note")

        comment=Comment(
            ticket_id=ticket_id,
            author_id=user_id,
            message=message.strip(),
            is_internal=is_internal
        )

        with transaction(self.db):
            self.comment_repository.create(comment)

        self.db.refresh(comment)
        return comment

    def list_comments(
            self,
            ticket_id,
            organization_id,
            user_id,
            role
    ):
        ticket=self.ticket_repository.get_by_id_for_organization(
            ticket_id,
            organization_id,
            created_by=user_id if role=="customer" else None
        )

        if ticket is None:
            raise NotFoundError("Ticket not found")

        include_internal=role in {"admin","agent"}

        return self.comment_repository.get_by_ticket(
            ticket_id,
            include_internal
        )

    def list_ticket_history(
            self,
            ticket_id,
            organization_id,
            user_id,
            role
    ):
        ticket=self.ticket_repository.get_by_id_for_organization(
            ticket_id,
            organization_id,
            created_by=user_id if role=="customer" else None
        )

        if ticket is None:
            raise NotFoundError("Ticket not found")

        if role =="customer":
            raise ForbiddenError("Customer cannot view internal ticket history")

        return self.history_repository.get_by_ticket(ticket_id)



        
    