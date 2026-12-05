import uuid
from datetime import datetime

from sqlalchemy import String,Uuid,DateTime,Boolean,func
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class User(Base):
    __tablename__="users"

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name:Mapped[str]=mapped_column(
        String(150),
        nullable=False
    )

    email:Mapped[str]=mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    password_hash:Mapped[str]=mapped_column(
        String(255),
        nullable=False
    )

    is_active:Mapped[bool]=mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    memberships:Mapped[list["Membership"]]=relationship(
        back_populates="user",
        cascade="all,delete-orphan"
    )

    created_tickets:Mapped[list["Ticket"]]=relationship(
        back_populates="creator",
        foreign_keys="Ticket.created_by"
    )

    assigned_tickets:Mapped[list["Ticket"]]=relationship(
        back_populates="assigned_agent",
        foreign_keys="Ticket.assigned_to"
    )

    comments:Mapped[list["Comment"]]=relationship(
        back_populates="author"
    )

    ticket_history:Mapped[list["TicketHistory"]]=relationship(
        back_populates="actor"
    )
