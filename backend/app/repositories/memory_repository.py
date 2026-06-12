from sqlalchemy.orm import Session
from backend.app.models.models import Memory
import datetime
import math

class MemoryRepository:
    @staticmethod
    def create(
        db: Session,
        user_id: str,
        memory_type: str,
        content: str,
        embedding: list[float] = None,
        importance: float = 0.5
    ) -> Memory:
        db_memory = Memory(
            user_id=user_id,
            memory_type=memory_type,
            content=content,
            embedding=embedding,
            importance=importance,
            created_at=datetime.datetime.utcnow()
        )
        db.add(db_memory)
        db.commit()
        db.refresh(db_memory)
        return db_memory

    @staticmethod
    def get_by_user_id(db: Session, user_id: str, memory_type: str = None) -> list[Memory]:
        query = db.query(Memory).filter(Memory.user_id == user_id)
        if memory_type:
            query = query.filter(Memory.memory_type == memory_type)
        return query.order_by(Memory.created_at.desc()).all()

    @staticmethod
    def similarity_search(
        db: Session,
        user_id: str,
        query_embedding: list[float],
        memory_type: str = None,
        limit: int = 5
    ) -> list[tuple[Memory, float]]:
        """
        Retrieves memories and ranks them by cosine similarity of embeddings.
        """
        memories = MemoryRepository.get_by_user_id(db, user_id, memory_type)
        
        scored_memories = []
        for m in memories:
            if not m.embedding or len(m.embedding) != len(query_embedding):
                continue
            
            # Compute Cosine Similarity
            dot_product = sum(a * b for a, b in zip(m.embedding, query_embedding))
            norm_a = math.sqrt(sum(a * a for a in m.embedding))
            norm_b = math.sqrt(sum(b * b for b in query_embedding))
            
            if norm_a == 0 or norm_b == 0:
                similarity = 0.0
            else:
                similarity = dot_product / (norm_a * norm_b)
                
            scored_memories.append((m, similarity))
            
        # Sort by similarity score descending
        scored_memories.sort(key=lambda x: x[1], reverse=True)
        return scored_memories[:limit]
