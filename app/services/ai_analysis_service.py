

from sqlalchemy.orm import Session
from app.models import AIAnalysis
from app.core.config import settings
from app.database.transaction import transaction

from app.core.exceptions import(
    NotFoundError,
    ConflictError,
    BadRequestError
)

from app.repositories.ai_analysis_repository import AIAnalysisRepository
from app.services.ai_services import GeminiAIService


class AIAnalysisService:
    def __init__(self,db:Session):
        self.db=db
        self.ai_repository=AIAnalysisRepository(db)
        self.gemini_service=GeminiAIService()


    def analyze_and_save(self,ticket):

        analysis=AIAnalysis(
            ticket_id=ticket.id,
            model_name=settings.GEMINI_MODEL,
            status="pending",
            attempt_count=0,
            is_reviewed=False
        )

        with transaction(self.db):
            self.ai_repository.create(analysis)

        self.db.refresh(analysis)

        analysis.attempt_count+=1

        try:
            result=self.gemini_service.analyze_ticket(
                        subject=ticket.subject,
                        description=ticket.description
                    )

            with transaction(self.db):
                analysis.category=result.category
                analysis.priority=result.priority
                analysis.sentiment=result.sentiment
                analysis.summary=result.summary
                analysis.suggested_action=result.suggested_action
                analysis.draft_reply=result.draft_reply
                analysis.status="completed"
                analysis.error_message=None

                ticket.category=result.category
                ticket.sentiment=result.sentiment
            
            self.db.refresh(analysis)
            self.db.refresh(ticket)

            return analysis

        except Exception as exc:
            with transaction(self.db):
                analysis.status="failed"
                analysis.error_message=str(exc)[:2000]

            self.db.refresh(analysis)
            return analysis


    def retry_analysis(self,ticket,analysis):
        if analysis.status=="pending":
            return analysis
        if analysis.status=="completed":
            return analysis
        if analysis.status!="failed":
            raise ConflictError("only failed analyses can be retried")

        with transaction(self.db):
            analysis.status="pending"
            analysis.error_message=None
            analysis.attempt_count+=1

        try:
            result=self.gemini_service.analyze_ticket(
                subject=ticket.subject,
                description=ticket.description
            )

            with transaction(self.db):
                analysis.category=result.category
                analysis.priority=result.priority
                analysis.sentiment=result.sentiment
                analysis.summary=result.summary
                analysis.suggested_action=result.suggested_action
                analysis.draft_reply=result.draft_reply
                analysis.status="completed"
                analysis.error_message=None

                ticket.category=result.category
                ticket.sentiment=result.sentiment

        except Exception as exc:
            with transaction(self.db):
                analysis.status="failed"
                analysis.error_message=str(exc)[:2000]

        self.db.refresh(analysis)
        return analysis

    def get_analysis(self,ticket_id):
        return self.ai_repository.get_by_ticket(ticket_id)

    def retry_ticket_analysis(self,ticket):
        analysis=self.ai_repository.get_by_ticket(ticket.id)

        if analysis is None:
            raise NotFoundError("AI Analysis not found")

        if analysis.status=="completed":
            raise ConflictError("AI analysis is already completed")

        if analysis.status=="pending":
            raise ConflictError("AI analysis is already being processed")

        if analysis.status!="failed":
            raise BadRequestError("Invalid AI analysis status")

        return self.retry_analysis(ticket,analysis)

    def review_analysis(self,analysis,draft_reply):

        if analysis.status!="completed":
            raise BadRequestError("Only completed ai analysis can be reviewed")

        with transaction(self.db):
            analysis.draft_reply=draft_reply.strip()
            analysis.is_reviewed=True

        self.db.refresh(analysis)

        return analysis

    
    