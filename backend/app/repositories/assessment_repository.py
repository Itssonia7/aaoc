from sqlalchemy.orm import Session
from backend.app.models.models import Assessment
from backend.app.schemas.schemas import AssessmentCreate

class AssessmentRepository:
    @staticmethod
    def create(db: Session, user_id: str, assessment_in: AssessmentCreate) -> Assessment:
        db_assessment = Assessment(
            user_id=user_id,
            title=assessment_in.title,
            score=assessment_in.score,
            max_score=assessment_in.max_score,
            metadata_json=assessment_in.metadata or {}
        )
        db.add(db_assessment)
        db.commit()
        db.refresh(db_assessment)
        return db_assessment

    @staticmethod
    def get_by_user_id(db: Session, user_id: str) -> list[Assessment]:
        return db.query(Assessment).filter(Assessment.user_id == user_id).order_by(Assessment.uploaded_at.desc()).all()
