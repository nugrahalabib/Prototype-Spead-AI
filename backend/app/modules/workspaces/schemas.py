# backend/app/modules/workspaces/schemas.py
from pydantic import BaseModel, ConfigDict
from typing import List, Optional

# --- SKEMA BARU UNTUK UPDATE KONTEKS INTI ---
class CoreContextUpdate(BaseModel):
    core_context: str
# -------------------------------------------

# Forward declaration untuk menghindari circular import
class User(BaseModel):
    id: int
    fullName: str
    email: str
    role: str
    
    model_config = ConfigDict(from_attributes=True)

class WorkspaceBase(BaseModel):
    company_name: str

class WorkspaceOnboardingUpdate(BaseModel):
    company_industry: str
    company_size: str
    manual_context: Optional[str] = None # <-- TAMBAHKAN INI

class WorkspaceCreate(WorkspaceBase):
    pass

class Workspace(WorkspaceBase):
    id: int
    company_industry: Optional[str] = None
    company_size: Optional[str] = None
    core_context: Optional[str] = None # <-- DAN TAMBAHKAN INI
    users: List[User] = []

    model_config = ConfigDict(from_attributes=True)

# Update skema User agar bisa menampilkan data workspace
User.model_rebuild()