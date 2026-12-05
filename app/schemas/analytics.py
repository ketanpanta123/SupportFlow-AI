from pydantic import BaseModel,ConfigDict
from uuid import UUID

class TicketCount(BaseModel):
    label:str
    count:int

class TicketOverview(BaseModel):
    total_tickets:int
    open_tickets:int
    in_progress_tickets:int
    waiting_for_customer_tickets:int
    resolved_tickets:int
    closed_tickets:int
    high_priority_tickets:int
    resolution_rate:float

class AgentPerformance(BaseModel):
    agent_id:UUID
    agent_name:str
    email:str
    assigned_tickets:int
    resolved_tickets:int

class OrganizationAnalyticsResponse(BaseModel):
    overview:TicketOverview
    status_distribution:list[TicketCount]
    category_distribution:list[TicketCount]
    agent_performance:list[AgentPerformance]


