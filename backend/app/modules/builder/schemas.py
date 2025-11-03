# backend/app/modules/builder/schemas.py
from pydantic import BaseModel
from typing import List, Optional

class BuilderRequest(BaseModel):
    prompt: str
    source_ids: List[int] = []
    template_id: Optional[int] = None
    web_search_enabled: bool = False
    citation_enabled: bool = False # <-- TAMBAHAN 1
    citation_style: str = 'apa'  # <-- TAMBAHAN 2

class BuilderResponse(BaseModel):
    content: str