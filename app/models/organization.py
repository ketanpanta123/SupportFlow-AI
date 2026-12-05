import uuid
from datetime import datetime

from sqlalchemy import String,Uuid,DateTime,func,Boolean,text,Text
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class Organization(Base):
    __tablename__="organizations"

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name:Mapped[str]=mapped_column(
        String(150),
        nullable=False
    )

    slug:Mapped[str]=mapped_column(
        String(150),
        unique=True,
        index=True,
        nullable=False
    )

    is_public:Mapped[bool]=mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False
    )

    support_enabled:Mapped[bool]=mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False
    )

    description:Mapped[str|None]=mapped_column(
        Text,
        nullable=True
    )

    logo_url:Mapped[str|None]=mapped_column(
        String(500),
        nullable=True
    )


    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    memberships:Mapped[list["Membership"]]=relationship(
        back_populates="organization",
        cascade="all,delete-orphan"
    )

    tickets:Mapped[list["Ticket"]]=relationship(
        back_populates="organization"
    )
    