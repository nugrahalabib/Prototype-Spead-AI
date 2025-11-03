# backend/app/modules/conversations/schemas.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from .models import MessageRole, ModuleType # <-- 1. Import Enum baru

class ConversationChunkBase(BaseModel):
    content: str
    role: MessageRole

class ConversationChunkCreate(ConversationChunkBase):
    pass

class ConversationChunk(ConversationChunkBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationBase(BaseModel):
    title: str

# --- 2. PERBARUI SKEMA INI ---
class ConversationCreate(ConversationBase):
    module_type: ModuleType # Tambahkan ini agar kita tahu chat ini untuk modul apa

class Conversation(ConversationBase):
    id: int
    created_at: datetime
    module_type: ModuleType # <-- 3. Tambahkan ini
    cross_session_memory_enabled: bool
    user_id: int
    workspace_id: int
    chunks: List[ConversationChunk] = []

    class Config:
        from_attributes = True

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    cross_session_memory_enabled: Optional[bool] = None