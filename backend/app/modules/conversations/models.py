# backend/app/modules/conversations/models.py
import enum
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Enum, func, Boolean
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import VECTOR
from app.core.database import Base

class MessageRole(str, enum.Enum):
    user = "user"
    ai = "ai"

# --- 1. ENUM BARU UNTUK "LABEL" MODUL ---
class ModuleType(str, enum.Enum):
    ai_partner = "ai_partner"
    docs_assistant = "docs_assistant"
# ------------------------------------

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, default="Percakapan Baru")
    created_at = Column(DateTime, server_default=func.now())
    
    # --- 2. TAMBAHKAN KOLOM "LABEL" MODUL DI SINI ---
    module_type = Column(Enum(ModuleType), nullable=False)
    
    cross_session_memory_enabled = Column(Boolean, default=True)

    # Kunci privasi
    user_id = Column(Integer, ForeignKey("users.id"))
    workspace_id = Column(Integer, ForeignKey("workspaces.id"))

    user = relationship("User")
    chunks = relationship("ConversationChunk", back_populates="conversation", cascade="all, delete-orphan")

class ConversationChunk(Base):
    __tablename__ = "conversation_chunks"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text)
    role = Column(Enum(MessageRole), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    embedding = Column(VECTOR(384), nullable=True)

    conversation_id = Column(Integer, ForeignKey("conversations.id"))
    
    conversation = relationship("Conversation", back_populates="chunks")