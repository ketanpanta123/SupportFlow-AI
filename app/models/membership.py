import uuid
from datetime import datetime

from sqlalchemy import String,Uuid,DateTime,ForeignKey,UniqueConstraint,func,CheckConstraint
from sqlalchemy.orm import Mapped,mapped_column,relationship

from app.database.base import Base

class Membership(Base):
    __tablename__="memberships"

    __table_args__=(
        UniqueConstraint(
            "user_id",
            "organization_id",
            name="uq_user_organization"
        ),
        CheckConstraint(
            "role IN ('admin', 'agent', 'customer')",
            name="ck_membership_valid_role"
        )
    )

    id:Mapped[uuid.UUID]=mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("users.id",ondelete="CASCADE"),
        nullable=False
    )

    organization_id:Mapped[uuid.UUID]=mapped_column(
        ForeignKey("organizations.id",ondelete="CASCADE"),
        nullable=False
    )

    role:Mapped[str]=mapped_column(
        String(20),
        nullable=False
    )

    created_at:Mapped[datetime]=mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    user:Mapped["User"]=relationship(
        back_populates="memberships"
    )

    organization:Mapped["Organization"]=relationship(
        back_populates="memberships"
    )

