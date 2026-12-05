import uuid
from datetime import datetime

from sqlalchemy import Uuid,DateTime,String,Text,ForeignKey,func,CheckConstraint
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class Ticket(Base):
    __tablename__="tickets"

    __table_args__ = (
        CheckConstraint(
            "priority IN ('low', 'medium', 'high', 'critical')",
            name="ck_ticket_valid_priority"
        ),
        CheckConstraint(
            "status IN ('open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed')",
            name="ck_ticket_valid_status"
        ),
    )

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    organization_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("organizations.id",ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    created_by:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("users.id",ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    assigned_to:Mapped[uuid.UUID|None]=mapped_column(
        ForeignKey("users.id",ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    subject:Mapped[str]=mapped_column(
        String(200),
        nullable=False
    )

    description:Mapped[str]=mapped_column(
        Text,
        nullable=False
    )

    category:Mapped[str|None]=mapped_column(
        String(50),
        nullable=True
    )

    priority:Mapped[str]=mapped_column(
        String(20),
        default="medium",
        server_default="medium",
        nullable=False
    )

    sentiment:Mapped[str|None]=mapped_column(
        String(20),
        nullable=True
    )

    status:Mapped[str]=mapped_column(
        String(30),
        default="open",
        nullable=False
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    organization:Mapped["Organization"]=relationship(
        back_populates="tickets"
    )

    creator:Mapped["User"]=relationship(
        back_populates="created_tickets",
        foreign_keys=[created_by]
    )

    assigned_agent:Mapped["User|None"]=relationship(
        back_populates="assigned_tickets",
        foreign_keys=[assigned_to]
    )

    comments:Mapped[list["Comment"]]=relationship(
        back_populates="ticket",
        cascade="all,delete-orphan"
    )

    history:Mapped[list["TicketHistory"]]=relationship(
        back_populates="ticket",
        cascade="all, delete-orphan"
    )

    ai_analysis:Mapped["AIAnalysis"]=relationship(
        back_populates="ticket",
        cascade="all,delete-orphan"
    )
