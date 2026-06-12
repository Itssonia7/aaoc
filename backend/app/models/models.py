import datetime
import uuid
from sqlalchemy import Column, String, Float, Integer, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=True)
    role = Column(String, default="student")
    password_hash = Column(String, nullable=False)  # For demo login credentials
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    profile = relationship("StudentProfile", back_populates="user", uselist=False)
    twin = relationship("StudentTwin", back_populates="user", uselist=False)
    assessments = relationship("Assessment", back_populates="user")
    weaknesses = relationship("Weakness", back_populates="user")
    interventions = relationship("Intervention", back_populates="user")
    memories = relationship("Memory", back_populates="user")

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), unique=True)
    target_exam = Column(String, nullable=False)
    target_score = Column(Integer, nullable=False)
    daily_study_hours = Column(Integer, default=4)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="profile")

class StudentTwin(Base):
    __tablename__ = "student_twin"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), unique=True)
    current_score = Column(Float, default=0.0)
    risk_score = Column(Float, default=0.0)  # 0.0 to 1.0
    knowledge_state = Column(JSON, default=dict)  # Topic masteries, etc.
    goal_state = Column(JSON, default=dict)       # Goals details
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="twin")

class Assessment(Base):
    __tablename__ = "assessments"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    score = Column(Float, nullable=False)
    max_score = Column(Float, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    metadata_json = Column(JSON, default=dict)  # named metadata_json to avoid SQLAlchemy conflict with metadata

    user = relationship("User", back_populates="assessments")

class Weakness(Base):
    __tablename__ = "weaknesses"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    topic = Column(String, nullable=False)
    severity = Column(Float, default=0.5)   # 0.0 to 1.0 severity
    confidence = Column(Float, default=0.5) # Agent's confidence
    identified_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="weaknesses")

class Intervention(Base):
    __tablename__ = "interventions"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    type = Column(String, nullable=False)  # study_task, revision_plan, mock_test
    description = Column(String, nullable=False)
    status = Column(String, default="pending")  # pending, approved, completed, rejected
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="interventions")
    outcomes = relationship("InterventionOutcome", back_populates="intervention")

class InterventionOutcome(Base):
    __tablename__ = "intervention_outcomes"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    intervention_id = Column(String, ForeignKey("interventions.id"))
    metric_name = Column(String, nullable=False)
    before_value = Column(Float, nullable=False)
    after_value = Column(Float, nullable=False)
    improvement = Column(Float, nullable=False)

    intervention = relationship("Intervention", back_populates="outcomes")

class Memory(Base):
    __tablename__ = "memories"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"))
    memory_type = Column(String, nullable=False)  # semantic, episodic, strategic
    content = Column(String, nullable=False)
    embedding = Column(JSON, nullable=True)  # List of floats
    importance = Column(Float, default=0.5)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="memories")

class AgentRun(Base):
    __tablename__ = "agent_runs"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    agent_name = Column(String, nullable=False)
    user_id = Column(String, nullable=True)
    status = Column(String, nullable=False)  # running, success, failed
    input_payload = Column(JSON, default=dict)
    output_payload = Column(JSON, default=dict)
    cost = Column(Float, default=0.0)
    latency = Column(Integer, default=0)  # in milliseconds
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Event(Base):
    __tablename__ = "events"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    event_type = Column(String, nullable=False)
    payload = Column(JSON, default=dict)
    processed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
