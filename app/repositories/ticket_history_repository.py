from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models import TicketHistory

class TicketHistoryRepository:
    def __init__(self,db:Session):
        self.db=db

    def create(self,history:TicketHistory):
        self.db.add(history)
        self.db.flush()
        return history

    def get_by_ticket(
            self,
            ticket_id
    ):
        statement=(
            select(TicketHistory)
            .where(TicketHistory.ticket_id==ticket_id)
            .order_by(TicketHistory.created_at.asc()))

        return self.db.scalars(statement).all()

    