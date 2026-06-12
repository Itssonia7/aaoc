from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# Auth
class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    token: str

class UserMeResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    role: str

class UserCreate(BaseModel):
    email: str
    password: str
    name: Optional[str] = None
    target_exam: str
    target_score: int
    daily_study_hours: int = 4

# Profiles
class ProfileResponse(BaseModel):
    id: str
    user_id: str
    target_exam: str
    target_score: int
    daily_study_hours: int
    created_at: datetime

    class Config:
        from_attributes = True

# Twin
class TwinResponse(BaseModel):
    risk_score: float
    weaknesses: List[Dict[str, Any]]
    current_score: float
    knowledge_state: Dict[str, Any]
    goal_state: Dict[str, Any]

    class Config:
        from_attributes = True

# Assessment
class AssessmentCreate(BaseModel):
    title: str
    score: float
    max_score: float
    metadata: Optional[Dict[str, Any]] = None

class AssessmentResponse(BaseModel):
    id: str
    user_id: str
    title: str
    score: float
    max_score: float
    uploaded_at: datetime
    metadata_json: Dict[str, Any] = Field(..., alias="metadata")

    class Config:
        from_attributes = True
        populate_by_name = True

# Weakness
class WeaknessResponse(BaseModel):
    id: str
    user_id: str
    topic: str
    severity: float
    confidence: float
    identified_at: datetime

    class Config:
        from_attributes = True

# Intervention
class InterventionResponse(BaseModel):
    id: str
    user_id: str
    type: str
    description: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class InterventionOutcomeResponse(BaseModel):
    id: str
    intervention_id: str
    metric_name: str
    before_value: float
    after_value: float
    improvement: float

    class Config:
        from_attributes = True

# Simulation
class SimulateRequest(BaseModel):
    scenario: str

class SimulateResponse(BaseModel):
    predicted_improvement: float

# Agent Run
class AgentRunResponse(BaseModel):
    id: str
    agent_name: str
    user_id: Optional[str] = None
    status: str
    input_payload: Dict[str, Any] = Field(..., alias="input")
    output_payload: Dict[str, Any] = Field(..., alias="output")
    cost: float
    latency: int
    created_at: datetime

    class Config:
        from_attributes = True
        populate_by_name = True
