from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.session import db_helper

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup hook: Open MongoDB connection
    await db_helper.connect_to_mongo()
    yield
    # Shutdown hook: Close MongoDB connection
    await db_helper.close_mongo_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.routes.auth import router as auth_router
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["Auth"])

from app.api.routes.journals import router as journal_router
app.include_router(journal_router, prefix=f"{settings.API_V1_STR}/journals", tags=["Journals"])

from app.api.routes.dashboard import router as dashboard_router
app.include_router(dashboard_router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["Dashboard"])

from app.api.routes.chat import router as chat_router
app.include_router(chat_router, prefix=f"{settings.API_V1_STR}/chat", tags=["Chat"])

from app.api.routes.reports import router as reports_router
app.include_router(reports_router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports"])

@app.get("/health", tags=["Health"])
async def health_check():
    """
    Service health check endpoint including database verification.
    """
    db_status = "uninitialized"
    if db_helper.client:
        try:
            await db_helper.client.admin.command('ping')
            db_status = "connected"
        except Exception:
            db_status = "error"
            
    return {
        "status": "healthy" if db_status == "connected" else "unhealthy",
        "project": settings.PROJECT_NAME,
        "environment": settings.ENVIRONMENT,
        "database": db_status
    }

@app.get("/", tags=["Root"])
def root():
    """
    Root endpoint redirecting or welcoming users.
    """
    return {
        "message": f"Welcome to the {settings.PROJECT_NAME} API. Access documentation at /docs"
    }
