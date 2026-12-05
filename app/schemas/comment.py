from datetime import datetime
from uuid import UUID

from pydantic import BaseModel,ConfigDict,Field

class CommentCreate(BaseModel):
    model_config=ConfigDict(extra="forbid")

    message:str=Field(min_length=1,max_length=5000)

class CommentResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    ticket_id:UUID
    author_id:UUID
    message:str
    is_internal:bool
    created_at:datetime

    