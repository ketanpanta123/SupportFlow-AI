from uuid import UUID

from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.api.dependencies import get_current_user,require_roles
from app.models import User,Membership

from app.services.analytics_service import AnalyticsService
from app.schemas.analytics import OrganizationAnalyticsResponse

router=APIRouter(
    prefix="/organizations/{organization_id}/analytics",
    tags=["Analytics"]
)

@router.get("",response_model=OrganizationAnalyticsResponse)
def get_organization_analytics(
    organization_id:UUID,
    db:Session=Depends(get_db),
    current_user:User=Depends(get_current_user),
    membership:Membership=Depends(require_roles("admin"))
):
    analytics_service=AnalyticsService(db)

    return analytics_service.get_organization_analytics(
        organization_id
    )
