from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Comment

class CommentRepository:
    def __init__(self,db:Session):
        self.db=db

    def create(self,comment:Comment):
        self.db.add(comment)
        self.db.flush()
        return comment

    def get_by_ticket(self,ticket_id,include_internal=False):
        statement=select(Comment).where(
            Comment.ticket_id==ticket_id
        )

        if not include_internal:
            statement=statement.where(
                Comment.is_internal.is_(False)
            )

        statement=statement.order_by(Comment.created_at)

        return self.db.scalars(statement).all()


    