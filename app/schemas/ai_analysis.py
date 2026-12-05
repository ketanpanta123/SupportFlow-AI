from datetime import datetime
from uuid import UUID
from typing import Literal

from pydantic import BaseModel,ConfigDict,Field

class AIAnalysisResponse(BaseModel):
    model_config=ConfigDict(from_attributes=True)

    id:UUID
    ticket_id:UUID
    model_name:str
    category:Literal["billing",
            "technical",
            "account",
            "order",
            "delivery",
            "refund",
            "other"] | None
    priority:Literal["low",
            "medium",
            "high",
            "critical"] |None
    sentiment:Literal[ "positive",
            "neutral",
            "negative"] |None
    summary:str|None
    suggested_action:str|None
    draft_reply:str|None
    is_reviewed:bool
    created_at:datetime
    status:Literal["pending","completed","failed"]
    error_message:str|None
    attempt_count:int

class AIAnalysisResult(BaseModel):
    

    category:Literal[
        "billing",
        "technical",
        "account",
        "order",
        "delivery",
        "refund",
        "other"
    ]

    priority:Literal[
        "low",
        "medium",
        "high",
        "critical"
    ]

    sentiment:Literal[
        "positive",
        "neutral",
        "negative"
    ]

    summary:str=Field(min_length=10,max_length=1000)

    suggested_action:str=Field(min_length=10,max_length=2000)

    draft_reply:str=Field(min_length=10,max_length=3000)

class AIAnalysisReview(BaseModel):
    draft_reply:str=Field(
        min_length=10,
        max_length=3000
    )
    model_config=ConfigDict(extra="forbid")
    