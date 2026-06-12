from sqlalchemy.orm import Session
from backend.app.models.models import StudentTwin, Weakness
import datetime

class TwinRepository:
    @staticmethod
    def get_by_user_id(db: Session, user_id: str) -> StudentTwin:
        twin = db.query(StudentTwin).filter(StudentTwin.user_id == user_id).first()
        if not twin:
            # Autocreate a default digital twin if none exists
            twin = StudentTwin(
                user_id=user_id,
                current_score=50.0,
                risk_score=0.5,
                knowledge_state={},
                goal_state={"status": "initializing"}
            )
            db.add(twin)
            db.commit()
            db.refresh(twin)
        return twin

    @staticmethod
    def update_twin(
        db: Session,
        user_id: str,
        current_score: float = None,
        risk_score: float = None,
        knowledge_state: dict = None,
        goal_state: dict = None
    ) -> StudentTwin:
        twin = TwinRepository.get_by_user_id(db, user_id)
        if current_score is not None:
            twin.current_score = current_score
        if risk_score is not None:
            twin.risk_score = risk_score
        if knowledge_state is not None:
            # Merge dictionary
            if isinstance(twin.knowledge_state, dict) and isinstance(knowledge_state, dict):
                merged = dict(twin.knowledge_state)
                merged.update(knowledge_state)
                twin.knowledge_state = merged
            else:
                twin.knowledge_state = knowledge_state
        if goal_state is not None:
            if isinstance(twin.goal_state, dict) and isinstance(goal_state, dict):
                merged = dict(twin.goal_state)
                merged.update(goal_state)
                twin.goal_state = merged
            else:
                twin.goal_state = goal_state
        twin.updated_at = datetime.datetime.utcnow()
        db.commit()
        db.refresh(twin)
        return twin

    @staticmethod
    def get_weaknesses(db: Session, user_id: str) -> list[Weakness]:
        return db.query(Weakness).filter(Weakness.user_id == user_id).all()

    @staticmethod
    def add_weakness(db: Session, user_id: str, topic: str, severity: float, confidence: float) -> Weakness:
        # Check if weakness already exists
        existing = db.query(Weakness).filter(Weakness.user_id == user_id, Weakness.topic == topic).first()
        if existing:
            existing.severity = severity
            existing.confidence = confidence
            existing.identified_at = datetime.datetime.utcnow()
            db.commit()
            db.refresh(existing)
            return existing
        
        weakness = Weakness(
            user_id=user_id,
            topic=topic,
            severity=severity,
            confidence=confidence
        )
        db.add(weakness)
        db.commit()
        db.refresh(weakness)
        return weakness

    @staticmethod
    def clear_weaknesses(db: Session, user_id: str):
        db.query(Weakness).filter(Weakness.user_id == user_id).delete()
        db.commit()
Class_name = "TwinRepository"
