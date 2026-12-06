from fastapi import FastAPI,Depends,Request
from sqlalchemy import text
from sqlalchemy.orm import Session
from fastapi.responses import JSONResponse

from fastapi.middleware.cors import CORSMiddleware


from app.core.config import settings
from app.database.connection import engine,get_db
from app.core.exceptions import (
    AppException,
    NotFoundError,
    ConflictError,
    UnauthorizedError,
    ForbiddenError,
    BadRequestError
)
from app.api.endpoints.auth import router as auth_router
from app.api.endpoints.tickets import router as ticket_router
from app.api.endpoints.ai_analysis import router as ai_router
from app.api.endpoints.organizations import router as organization_router
from app.api.endpoints.analytics import router as analytics_router

app = FastAPI(title=settings.APP_NAME)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://support-flow-ai-three.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router,prefix="/api")
app.include_router(ticket_router,prefix="/api")
app.include_router(ai_router,prefix="/api")
app.include_router(organization_router,prefix="/api")
app.include_router(analytics_router,prefix="/api")




@app.get("/")
def home():
    return {"message": "Welcome to SupportFlow AI"}

@app.get("/health/db-session")
def check_database(db:Session=Depends(get_db)):
    result=db.execute(text("SELECT 1"))
    return {
        "database": "connected",
        "test_query_result": result.scalar()
    }

@app.exception_handler(AppException)
async def app_exception_handler(
    request:Request,
    exc:AppException
):
    status_codes={
        NotFoundError:404,
        ConflictError:409,
        UnauthorizedError:401,
        ForbiddenError:403,
        BadRequestError:400
    }

    status_code=status_codes.get(type(exc),500)

    return JSONResponse(
        status_code=status_code,
        content={
            "success":False,
            "error":{
                "message":exc.message
            }
        }
    )