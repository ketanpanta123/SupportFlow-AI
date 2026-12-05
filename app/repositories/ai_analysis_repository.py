from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AIAnalysis

class AIAnalysisRepository:
    def __init__(self,db:Session):
        self.db=db

    def create(self,analysis:AIAnalysis):
        self.db.add(analysis)
        self.db.flush()
        return analysis

    def get_by_ticket(self,ticket_id):
        statement=select(AIAnalysis).where(
            AIAnalysis.ticket_id==ticket_id,
        ).order_by(AIAnalysis.created_at.desc())

        return self.db.scalars(statement).first()

    def get_by_id(self,analysis_id):
        return self.db.get(AIAnalysis,analysis_id)

    def get_by_ticket_and_id(self,ticket_id,analysis_id):
        statement=select(AIAnalysis).where(
            AIAnalysis.id==analysis_id,
            AIAnalysis.ticket_id==ticket_id
        )

        return self.db.scalar(statement)