from uuid import UUID
from sqlalchemy import select,or_
from sqlalchemy.orm import Session

from app.models import Ticket

class TicketRepository:
    def __init__(self,db:Session):
        self.db=db

    def get_by_id_for_organization(
            self,
            ticket_id:UUID,
            organization_id:UUID,
            created_by:UUID|None=None
            ):
        statement=select(Ticket).where(
            Ticket.id==ticket_id,
            Ticket.organization_id==organization_id
        )
        if created_by is not None:
            statement=statement.where(
                Ticket.created_by==created_by
            )
        return self.db.scalar(statement)

    def get_by_organization(
            self,
            organization_id:UUID,
            created_by:UUID|None=None,
            limit:int=50,
            offset:int=0,
            status=None,
            priority=None,
            category=None,
            assigned_to=None,
            search=None
            ):
        statement=select(Ticket).where(
            Ticket.organization_id==organization_id
        )
        if created_by is not None:
            statement=statement.where(
                Ticket.created_by==created_by
            )

        if status:
            statement=statement.where(
                Ticket.status==status
            )

        if priority:
            statement=statement.where(
                Ticket.priority==priority
            )

        if category:
            statement=statement.where(
                Ticket.category==category
            )

        if assigned_to:
            statement=statement.where(
                Ticket.assigned_to==assigned_to
            )

        if search:
            search_term=f"%{search.strip()}%"

            statement=statement.where(
                or_(
                Ticket.subject.ilike(search_term),
                Ticket.description.ilike(search_term)
                )
            )

        statement=(
            statement.order_by(Ticket.created_at.desc())
            .limit(limit)
            .offset(offset)
        )

        return self.db.scalars(statement).all()

    def create(self,ticket:Ticket):
        self.db.add(ticket)
        self.db.flush()
        return ticket
    

    