# backend/app/modules/templates/models.py
import enum
from sqlalchemy import Column, Integer, String, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.core.database import Base

# Membuat tipe data Enum untuk level template
class TemplateLevel(str, enum.Enum):
    official = "official"
    team = "team"
    personal = "personal"

class Template(Base):
    __tablename__ = "templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    category = Column(String, index=True)
    content = Column(Text) # Ini adalah "resep" template dengan placeholder
    
    level = Column(Enum(TemplateLevel), nullable=False, default=TemplateLevel.personal)
    
    # Menandakan status pengajuan untuk template Tim
    # Nilainya bisa: 'none', 'pending_approval', 'approved', 'rejected'
    submission_status = Column(String, default="none") 
    
    # Relasi ke workspace dan user yang membuat
    workspace_id = Column(Integer, ForeignKey("workspaces.id"))
    creator_id = Column(Integer, ForeignKey("users.id"))

    creator = relationship("User")
    workspace = relationship("Workspace")