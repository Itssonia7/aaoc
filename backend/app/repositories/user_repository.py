from sqlalchemy.orm import Session
from backend.app.models.models import User, StudentProfile
from backend.app.schemas.schemas import UserCreate
import hashlib

class UserRepository:
    @staticmethod
    def get_by_email(db: Session, email: str) -> User:
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_by_id(db: Session, user_id: str) -> User:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def hash_password(password: str) -> str:
        # Salted SHA-256 is 100% portable, lightweight, and works natively in Python 3.12
        salt = "aaoc_salt_key_2026_"
        return hashlib.sha256((salt + password).encode("utf-8")).hexdigest()

    @classmethod
    def create(cls, db: Session, user_in: UserCreate) -> User:
        hashed_password = cls.hash_password(user_in.password)
        db_user = User(
            email=user_in.email,
            name=user_in.name,
            password_hash=hashed_password,
            role="student"
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)

        # Create Profile
        db_profile = StudentProfile(
            user_id=db_user.id,
            target_exam=user_in.target_exam,
            target_score=user_in.target_score,
            daily_study_hours=user_in.daily_study_hours
        )
        db.add(db_profile)
        db.commit()
        db.refresh(db_profile)

        return db_user

    @classmethod
    def verify_password(cls, plain_password: str, hashed_password: str) -> bool:
        return cls.hash_password(plain_password) == hashed_password
