# backend/app/modules/documents/models.py
import enum
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, Enum, func
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import VECTOR
from app.core.database import Base
from app.modules.users.models import User

class DocumentStatus(str, enum.Enum):
    pending_approval = "pending_approval"
    approved = "approved"

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String, index=True) # Nama unik (UUID) untuk disimpan di server
    
    # --- KOLOM BARU UNTUK MENYIMPAN NAMA FILE ASLI ---
    original_file_name = Column(String, index=True)
    # -----------------------------------------------
    
    uploader_id = Column(Integer, ForeignKey("users.id"))
    workspace_id = Column(Integer, index=True)

    status = Column(Enum(DocumentStatus), nullable=False, default=DocumentStatus.pending_approval)
    created_at = Column(DateTime, server_default=func.now())
    
    uploader = relationship("User")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")

class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text)
    embedding = Column(VECTOR(384))
    document_id = Column(Integer, ForeignKey("documents.id"))

    document = relationship("Document", back_populates="chunks")