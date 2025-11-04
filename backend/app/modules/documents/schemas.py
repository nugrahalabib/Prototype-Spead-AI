from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from .models import DocumentStatus
from app.modules.ai_partner.schemas import HistoryMessage

from pydantic import ConfigDict

class UserInfo(BaseModel):
    id: int
    fullName: str

    model_config = ConfigDict(from_attributes=True)

class DocumentBase(BaseModel):
    file_name: str
    # --- 1. TAMBAHKAN NAMA ASLI DI SINI JUGA ---
    original_file_name: str

class Document(DocumentBase):
    id: int
    uploader: UserInfo
    workspace_id: int
    status: DocumentStatus
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class QueryRequest(BaseModel):
    question: str
    conversation_id: int
    history: Optional[List[HistoryMessage]] = []

# Skema baru yang lebih kaya untuk setiap sumber kutipan
class SourceChunk(BaseModel):
    content: str
    # --- 2. GANTI NAMA FIELD INI AGAR KONSISTEN ---
    original_file_name: str # Sebelumnya: file_name

    model_config = ConfigDict(from_attributes=True)

class QueryResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]
