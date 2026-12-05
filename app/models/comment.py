import uuid
from datetime import datetime

from sqlalchemy import String,Uuid,Text,Boolean,DateTime,ForeignKey,func
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class Comment(Base):
    __tablename__="comments"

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

    author_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("users.id",ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    message:Mapped[str]=mapped_column(
        Text,
        nullable=False
    )

    is_internal:Mapped[bool]=mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    ticket:Mapped["Ticket"]=relationship(
        back_populates="comments"
    )

    author:Mapped["User"]=relationship(
        back_populates="comments"
    )