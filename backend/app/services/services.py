from sqlalchemy.orm import Session
from backend.app.repositories.user_repository import UserRepository
from backend.app.repositories.twin_repository import TwinRepository
from backend.app.repositories.assessment_repository import AssessmentRepository
from backend.app.repositories.memory_repository import MemoryRepository
from backend.app.models.models import Assessment, Intervention, AgentRun, Event
from backend.app.schemas.schemas import AssessmentCreate, SimulateRequest
from backend.app.workflows.orchestrator import WorkflowOrchestrator
from backend.app.agents.agent_manager import AgentManager
import random

class TwinService:
    @staticmethod
    def get_twin_data(db: Session, user_id: str) -> dict:
        twin = TwinRepository.get_by_user_id(db, user_id)
        weaknesses_objs = TwinRepository.get_weaknesses(db, user_id)
        
        weaknesses = []
        for w in weaknesses_objs:
            weaknesses.append({
                "topic": w.topic,
                "severity": w.severity,
                "confidence": w.confidence,
                "identified_at": w.identified_at.isoformat()
            })
            
        return {
            "risk_score": twin.risk_score,
            "current_score": twin.current_score,
            "knowledge_state": twin.knowledge_state or {},
            "goal_state": twin.goal_state or {},
            "weaknesses": weaknesses
        }

class AssessmentService:
    @staticmethod
    async def create_assessment(db: Session, user_id: str, assessment_in: AssessmentCreate) -> dict:
        # 1. Save assessment
        assessment = AssessmentRepository.create(db, user_id, assessment_in)
        
        # 2. Log upload event
        event = Event(
            event_type="ASSESSMENT_UPLOADED",
            payload={
                "assessment_id": assessment.id,
                "title": assessment.title,
                "score": assessment.score,
                "max_score": assessment.max_score
            },
            processed=False
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        
        # 3. Synchronously execute Phase 1 of the agent workflow
        # In a real system, this could run in a background task, but for hackathon execution
        # running it synchronously makes the UI instantly update and show the full agent trace.
        result = await WorkflowOrchestrator.run_diagnosis_pipeline(db, user_id, assessment.id)
        
        # Mark event as processed
        event.processed = True
        db.commit()
        
        return {
            "assessment_id": assessment.id,
            "title": assessment.title,
            "workflow_result": result
        }

class SimulationService:
    @staticmethod
    async def simulate_scenario(db: Session, user_id: str, scenario: str) -> dict:
        # Run Simulation Agent
        sim_input = {"scenario": scenario}
        res = await AgentManager.execute_agent("Simulation", user_id, sim_input)
        
        # Log agent run
        WorkflowOrchestrator.log_agent_run(
            db, "Simulation", user_id, res["status"],
            sim_input, res["output"], res["cost"], res["latency_ms"]
        )
        
        return {
            "predicted_improvement": res["output"].get("predicted_improvement", 10.0),
            "risk_reduction": res["output"].get("risk_reduction", 0.1),
            "impact": res["output"].get("impact", "MEDIUM"),
            "resource_cost_hours": res["output"].get("resource_cost_hours", 12)
        }

class MemoryService:
    @staticmethod
    def get_memories(db: Session, user_id: str, memory_type: str = None) -> list:
        return MemoryRepository.get_by_user_id(db, user_id, memory_type)

    @staticmethod
    def add_memory(
        db: Session,
        user_id: str,
        memory_type: str,
        content: str,
        importance: float = 0.5
    ) -> dict:
        # Generate mock 8-dim embedding based on hashing the text words
        # (This acts as a deterministic mock vector space)
        words = content.split()
        embedding = [0.0] * 8
        for i, word in enumerate(words):
            val = sum(ord(c) for c in word) / 1000.0
            idx = i % 8
            embedding[idx] = (embedding[idx] + val) % 1.0
            
        memory = MemoryRepository.create(
            db=db,
            user_id=user_id,
            memory_type=memory_type,
            content=content,
            embedding=embedding,
            importance=importance
        )
        return {
            "id": memory.id,
            "memory_type": memory.memory_type,
            "content": memory.content,
            "importance": memory.importance
        }

    @staticmethod
    def search_memories(db: Session, user_id: str, query: str, limit: int = 5) -> list:
        # Create same deterministic mock embedding for the query
        words = query.split()
        query_embedding = [0.0] * 8
        for i, word in enumerate(words):
            val = sum(ord(c) for c in word) / 1000.0
            idx = i % 8
            query_embedding[idx] = (query_embedding[idx] + val) % 1.0
            
        scored = MemoryRepository.similarity_search(db, user_id, query_embedding, limit=limit)
        results = []
        for memory, score in scored:
            results.append({
                "id": memory.id,
                "memory_type": memory.memory_type,
                "content": memory.content,
                "importance": memory.importance,
                "created_at": memory.created_at.isoformat(),
                "similarity_score": round(score, 4)
            })
        return results

class InterventionService:
    @staticmethod
    def get_interventions(db: Session, user_id: str) -> list[Intervention]:
        return db.query(Intervention).filter(Intervention.user_id == user_id).order_by(Intervention.created_at.desc()).all()

    @staticmethod
    async def complete_intervention(db: Session, user_id: str, intervention_id: str) -> dict:
        # Execute Phase 2: Complete the intervention, run evaluations, reflection, and save to memory
        result = await WorkflowOrchestrator.run_execution_pipeline(db, user_id, intervention_id)
        return result

class AgentService:
    @staticmethod
    def get_agent_runs(db: Session, user_id: str = None) -> list[AgentRun]:
        query = db.query(AgentRun)
        if user_id:
            query = query.filter(AgentRun.user_id == user_id)
        return query.order_by(AgentRun.created_at.desc()).all()
