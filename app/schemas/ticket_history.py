from datetime import datetime
from uuid import UUID

from pydantic import BaseModel,ConfigDict

class TicketHistoryResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    ticket_id:UUID
    actor_id:UUID | None
    action:str
    old_value:str|None
    new_value:str|None
    created_at:datetime

    