from sqlalchemy import select,func,case
from sqlalchemy.orm import Session

from app.models import Ticket,User,Membership

class AnalyticsRepository:
    def __init__(self,db:Session):
        self.db=db

    def get_ticket_overview(self,organization_id):
        statement=select(
            func.count(Ticket.id).label("total"),
            func.count(Ticket.id).filter(
                Ticket.status=="open"
            ).label("open"),
            func.count(Ticket.id).filter(
                Ticket.status=="in_progress"
            ).label("in_progress"),
            func.count(Ticket.id).filter(
                Ticket.status=="waiting_for_customer"
            ).label("waiting"),
            func.count(Ticket.id).filter(
                Ticket.status=="resolved"
            ).label("resolved"),
            func.count(Ticket.id).filter(
                Ticket.status=="closed"
            ).label("closed"),
            func.count(Ticket.id).filter(
                Ticket.priority.in_(["high","critical"])
            ).label("high_priority")
        ).where(
            Ticket.organization_id==organization_id
        )

        return self.db.execute(statement).mappings().one()

    def get_distribution(self,organization_id,field):
        statement=(
            select(
                field.label("label"),
                func.count(Ticket.id).label("count")
            ).where(Ticket.organization_id==organization_id)
            .group_by(field)
            .order_by(func.count(Ticket.id).desc())
        )

        results=self.db.execute(statement).mappings().all()

        return [
            {
                "label": row["label"] or "Uncategorized",
                "count":row["count"]
            }
            for row in results
        ]

    def get_agent_performance(self,organization_id):
        statement=(
            select(
                User.id.label("agent_id"),
                User.name.label("agent_name"),
                User.email.label("email"),

                func.count(Ticket.id).label("assigned_tickets"),
                func.count(Ticket.id).filter(
                    Ticket.status.in_(["resolved","closed"])
                ).label("resolved_tickets")
            )
            .join(
                Membership,
                Membership.user_id==User.id
            )
            .outerjoin(
                Ticket,
                (Ticket.assigned_to==User.id)
                &(Ticket.organization_id==organization_id)
            )
            .where(
                Membership.organization_id==organization_id,
                Membership.role=="agent",
                User.is_active==True
            )
            .group_by(User.id,User.name,User.email)
            .order_by(func.count(Ticket.id).desc())
        )

        return self.db.execute(statement).mappings().all()