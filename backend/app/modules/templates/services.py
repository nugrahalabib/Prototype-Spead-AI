# backend/app/modules/templates/services.py
from sqlalchemy.orm import Session
from . import models, schemas

def create_template(db: Session, template: schemas.TemplateCreate, creator_id: int, workspace_id: int):
    """
    Membuat template baru. Secara default, levelnya adalah 'personal'.
    """
    db_template = models.Template(
        **template.model_dump(),
        creator_id=creator_id,
        workspace_id=workspace_id,
        level=models.TemplateLevel.personal # Default level
    )
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    return db_template

def get_template_by_id(db: Session, template_id: int, workspace_id: int):
    """
    Mengambil satu template spesifik berdasarkan ID, memastikan template itu milik workspace yang benar.
    """
    return db.query(models.Template).filter(
        models.Template.id == template_id,
        models.Template.workspace_id == workspace_id
    ).first()

def get_templates_by_workspace(db: Session, workspace_id: int):
    """
    Mengambil semua template yang dimiliki oleh sebuah workspace.
    """
    return db.query(models.Template).filter(models.Template.workspace_id == workspace_id).all()

def update_template(db: Session, template_id: int, template_update: schemas.TemplateUpdate, workspace_id: int):
    """
    Memperbarui template yang sudah ada.
    """
    db_template = get_template_by_id(db, template_id, workspace_id)
    if not db_template:
        return None
    
    update_data = template_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_template, key, value)
    
    db.commit()
    db.refresh(db_template)
    return db_template

def delete_template(db: Session, template_id: int, workspace_id: int):
    """
    Menghapus template yang sudah ada.
    """
    db_template = get_template_by_id(db, template_id, workspace_id)
    if not db_template:
        return None
        
    db.delete(db_template)
    db.commit()
    return db_template