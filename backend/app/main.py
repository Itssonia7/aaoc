from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.api.endpoints import router as api_router
from backend.app.repositories.user_repository import UserRepository
from backend.app.schemas.schemas import UserCreate
from backend.app.repositories.twin_repository import TwinRepository

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
def startup_event():
    # Seed default user for the hackathon MVP demo
    db = SessionLocal()
    try:
        default_email = "student@aaoc.edu"
        default_user = UserRepository.get_by_email(db, email=default_email)
        if not default_user:
            print("Seeding default demo student...")
            user_in = UserCreate(
                email=default_email,
                password="password123",
                name="Alex Mercer",
                target_exam="GATE (Computer Science)",
                target_score=85,
                daily_study_hours=6
            )
            user = UserRepository.create(db, user_in)
            
            # Initialize twin
            TwinRepository.get_by_user_id(db, user.id)
            print("Demo student seeded successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Autonomous Academic Operations Center (AAOC) Backend API. Go to /docs for API documentation."}
