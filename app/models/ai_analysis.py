import uuid
from datetime import datetime

from sqlalchemy import Uuid,String,Text,DateTime,func,ForeignKey,Boolean,Integer,UniqueConstraint,text
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class AIAnalysis(Base):
    __tablename__="ai_analysis"

    __table_args__=(
        UniqueConstraint("ticket_id",name="uq_ai_analysis_ticket"),
    )

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    ticket_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("tickets.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    model_name:Mapped[str]=mapped_column(
        String(100),
        nullable=False
    )

    category:Mapped[str|None]=mapped_column(
        String(50),
        nullable=True
    )

    priority:Mapped[str|None]=mapped_column(
        String(20),
        nullable=True
    )

    sentiment:Mapped[str|None]=mapped_column(
        String(20),
        nullable=True
    )

    summary:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    suggested_action:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    draft_reply:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    is_reviewed:Mapped[bool]=mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    status:Mapped[str]=mapped_column(
        String(20),
        nullable=False,
        default="pending",
        server_default="pending"
    )

    error_message:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    attempt_count:Mapped[int]=mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    ticket:Mapped["Ticket"]=relationship(
        back_populates="ai_analysis"
    )