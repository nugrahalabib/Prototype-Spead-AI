# backend/app/modules/workspaces/models.py
from sqlalchemy import Column, Integer, String, Text # <-- Import Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class Workspace(Base):
    __tablename__ = "workspaces"

    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String, index=True)
    company_industry = Column(String)
    company_size = Column(String)
    
    # --- KOLOM BARU UNTUK MENYIMPAN KONTEKS INTI ---
    core_context = Column(Text, nullable=True)

    # Relasi one-to-many: Satu Workspace memiliki banyak User
    users = relationship("User", back_populates="workspace")