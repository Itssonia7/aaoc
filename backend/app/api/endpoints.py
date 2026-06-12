from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import datetime
from jose import jwt

from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.models.models import User, StudentProfile, StudentTwin
from backend.app.repositories.user_repository import UserRepository
from backend.app.repositories.twin_repository import TwinRepository
from backend.app.schemas.schemas import (
    LoginRequest, TokenResponse, UserMeResponse, UserCreate,
    AssessmentCreate, AssessmentResponse, TwinResponse,
    SimulateRequest, SimulateResponse, InterventionResponse,
    AgentRunResponse
)
from backend.app.services.services import (
    TwinService, AssessmentService, SimulationService,
    MemoryService, InterventionService, AgentService
)
from backend.app.api.deps import get_current_user

router = APIRouter()

def create_access_token(user_id: str) -> str:
    expire = datetime.datetime.utcnow() + datetime.timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode = {"exp": expire, "sub": str(user_id)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt

# --- AUTHENTICATION ---

@router.post("/auth/register", response_model=TokenResponse)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    db_user = UserRepository.get_by_email(db, email=user_in.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    user = UserRepository.create(db, user_in)
    
    # Initialize Digital Twin
    TwinRepository.get_by_user_id(db, user.id)
    
    # Seed a welcome strategic memory
    MemoryService.add_memory(
        db=db,
        user_id=user.id,
        memory_type="strategic",
        content=f"Primary Goal: Pass target exam {user_in.target_exam} with score >= {user_in.target_score}. Daily Study Target: {user_in.daily_study_hours} hours.",
        importance=1.0
    )
    
    token = create_access_token(user.id)
    return {"token": token}

@router.post("/auth/login", response_model=TokenResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = UserRepository.get_by_email(db, email=login_data.email)
    if not user or not UserRepository.verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    token = create_access_token(user.id)
    return {"token": token}

@router.get("/users/me", response_model=UserMeResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "role": current_user.role
    }

# --- ASSESSMENT ---

@router.post("/assessments")
async def upload_assessment(
    assessment_data: AssessmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = await AssessmentService.create_assessment(
        db=db,
        user_id=current_user.id,
        assessment_in=assessment_data
    )
    return {"assessment_id": result["assessment_id"]}

import io
import re
import csv
from pypdf import PdfReader

@router.post("/assessments/upload-file")
async def upload_file_assessment(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    filename = file.filename or ""
    content_type = file.content_type or ""
    
    title = f"Uploaded Transcript ({filename})"
    score = 75.0
    max_score = 100.0
    
    try:
        contents = await file.read()
        
        if filename.endswith(".csv") or content_type == "text/csv":
            text = contents.decode("utf-8", errors="ignore")
            reader = csv.reader(io.StringIO(text))
            rows = list(reader)
            for row in rows:
                if len(row) >= 3:
                    try:
                        row_title = row[0].strip()
                        row_score = float(row[1].strip())
                        row_max = float(row[2].strip())
                        if row_score <= row_max:
                            title = row_title
                            score = row_score
                            max_score = row_max
                            break
                    except ValueError:
                        continue
                elif len(row) == 2:
                    try:
                        row_score = float(row[0].strip())
                        row_max = float(row[1].strip())
                        if row_score <= row_max:
                            score = row_score
                            max_score = row_max
                            break
                    except ValueError:
                        continue
                        
        elif filename.endswith(".pdf") or content_type == "application/pdf":
            pdf_file = io.BytesIO(contents)
            reader = PdfReader(pdf_file)
            full_text = ""
            for page in reader.pages:
                text_content = page.extract_text()
                if text_content:
                    full_text += text_content + "\n"
            
            title_match = re.search(r"(?:Exam|Subject|Title|Course):\s*(.+)", full_text, re.IGNORECASE)
            if title_match:
                title = title_match.group(1).strip()
            else:
                title = f"PDF: {filename.replace('.pdf', '')}"
                
            fraction_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:/|out\s+of)\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
            if fraction_match:
                score = float(fraction_match.group(1))
                max_score = float(fraction_match.group(2))
            else:
                score_match = re.search(r"(?:Score|Marks?|Obtained):\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
                max_match = re.search(r"(?:Max|Total|Out\s+of):\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
                if score_match:
                    score = float(score_match.group(1))
        elif filename.endswith(".txt") or content_type == "text/plain":
            full_text = contents.decode("utf-8", errors="ignore")
            title_match = re.search(r"(?:Exam|Subject|Title|Course):\s*(.+)", full_text, re.IGNORECASE)
            if title_match:
                title = title_match.group(1).strip()
            else:
                title = f"Text File: {filename.replace('.txt', '')}"
                
            fraction_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:/|out\s+of)\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
            if fraction_match:
                score = float(fraction_match.group(1))
                max_score = float(fraction_match.group(2))
            else:
                score_match = re.search(r"(?:Score|Marks?|Obtained):\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
                max_match = re.search(r"(?:Max|Total|Out\s+of):\s*(\d+(?:\.\d+)?)", full_text, re.IGNORECASE)
                if score_match:
                    score = float(score_match.group(1))

                if max_match:
                    max_score = float(max_match.group(1))
        else:
            raise HTTPException(status_code=400, detail="Unsupported format. Only PDF and CSV accepted.")
    except Exception as e:
        print(f"File parsing error: {e}")
        
    if score > max_score or score < 0 or max_score <= 0:
        score = min(score, max_score)
        if score < 0: score = 0
        if max_score <= 0: max_score = 100
        
    result = await AssessmentService.create_assessment(
        db=db,
        user_id=current_user.id,
        assessment_in=AssessmentCreate(title=title, score=score, max_score=max_score)
    )
    return {
        "assessment_id": result["assessment_id"],
        "parsed": {"title": title, "score": score, "max_score": max_score}
    }

# --- DIGITAL TWIN ---

@router.get("/twin", response_model=TwinResponse)
def get_twin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    twin_data = TwinService.get_twin_data(db, current_user.id)
    return twin_data

# --- SIMULATION ---

@router.post("/simulate", response_model=SimulateResponse)
async def simulate(
    request: SimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    res = await SimulationService.simulate_scenario(
        db=db,
        user_id=current_user.id,
        scenario=request.scenario
    )
    return {"predicted_improvement": res["predicted_improvement"]}

# --- INTERVENTIONS ---

@router.get("/interventions", response_model=List[InterventionResponse])
def get_interventions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    interventions = InterventionService.get_interventions(db, current_user.id)
    return interventions

@router.post("/interventions/{id}/complete")
async def complete_intervention(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Runs the Phase 2 orchestrator flow
    result = await InterventionService.complete_intervention(db, current_user.id, id)
    if "error" in result:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    return {"status": "completed"}

# --- MEMORY ---

@router.post("/memories")
def add_memory(
    payload: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    memory_type = payload.get("memory_type", "episodic")
    content = payload.get("content", "")
    importance = payload.get("importance", 0.5)
    
    if not content:
        raise HTTPException(status_code=400, detail="Content is required")
        
    res = MemoryService.add_memory(db, current_user.id, memory_type, content, importance)
    return res

@router.get("/memories")
def list_or_search_memories(
    query: Optional[str] = None,
    memory_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if query:
        # Cosine similarity vector search
        return MemoryService.search_memories(db, current_user.id, query)
    else:
        # Standard retrieval
        memories = MemoryService.get_memories(db, current_user.id, memory_type)
        return [{
            "id": m.id,
            "memory_type": m.memory_type,
            "content": m.content,
            "importance": m.importance,
            "created_at": m.created_at.isoformat()
        } for m in memories]

# --- AUDITING / AGENT RUNS ---

@router.get("/agent-runs", response_model=List[AgentRunResponse])
def get_agent_runs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Filter by user_id for security
    runs = AgentService.get_agent_runs(db, current_user.id)
    return runs
