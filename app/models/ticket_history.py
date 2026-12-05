import uuid
from datetime import datetime

from sqlalchemy import String,Uuid,Text,DateTime,ForeignKey,func
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class TicketHistory(Base):
    __tablename__="ticket_history"

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    ticket_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("tickets.id",ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    actor_id:Mapped[uuid.UUID|None]=mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    action:Mapped[str]=mapped_column(
        String(50),
        nullable=False
    )

    old_value:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    new_value:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    ticket:Mapped["Ticket"]=relationship(
        back_populates="history"
    )

    actor:Mapped["User |None"]=relationship(
        back_populates="ticket_history"
    )