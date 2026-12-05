from sqlalchemy.orm import Session

from app.models import Ticket

from app.repositories.analytics_repository import AnalyticsRepository

class AnalyticsService:

    def __init__(self,db:Session):
        self.analytics_repository=AnalyticsRepository(db)

    def get_organization_analytics(self,organization_id):
        overview_data=self.analytics_repository.get_ticket_overview(
            organization_id
        )

        total=overview_data["total"]
        resolved=overview_data["resolved"]+overview_data["closed"]

        resolution_rate=(
            round((resolved/total)*100,2)
            if total>0 else 0.00
        )

        overview={
            "total_tickets":total,
            "open_tickets":overview_data["open"],
            "in_progress_tickets":overview_data["in_progress"],
            "waiting_for_customer_tickets":overview_data["waiting"],
            "resolved_tickets":overview_data["resolved"],
            "closed_tickets":overview_data["closed"],
            "high_priority_tickets":overview_data["high_priority"],
            "resolution_rate":resolution_rate
        }

        return {
            "overview":overview,
            "status_distribution":
            self.analytics_repository.get_distribution(
                organization_id,Ticket.status
            ),
            "priority_distribution":
            self.analytics_repository.get_distribution(
                organization_id,Ticket.priority
            ),
            "category_distribution":
            self.analytics_repository.get_distribution(
                organization_id,Ticket.category
            ),
            "agent_performance":
            self.analytics_repository.get_agent_performance(
                organization_id
            )
        }