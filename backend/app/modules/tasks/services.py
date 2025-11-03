from sqlalchemy.orm import Session
from . import models, schemas

def get_tasks_by_owner(db: Session, owner_id: int, workspace_id: int):
    """Mengambil semua tugas milik seorang pengguna di dalam workspace tertentu."""
    return db.query(models.Task).filter(models.Task.owner_id == owner_id, models.Task.workspace_id == workspace_id).all()

def create_task(db: Session, task: schemas.TaskCreate, owner_id: int, workspace_id: int):
    """Membuat tugas baru di database."""
    db_task = models.Task(
        text=task.text, 
        owner_id=owner_id,
        workspace_id=workspace_id
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: int, task_update: schemas.TaskUpdate, owner_id: int):
    """Memperbarui tugas yang ada (misalnya, menandai selesai)."""
    db_task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == owner_id).first()
    if db_task:
        if task_update.text is not None:
            db_task.text = task_update.text
        if task_update.completed is not None:
            db_task.completed = task_update.completed
        db.commit()
        db.refresh(db_task)
    return db_task

def delete_task(db: Session, task_id: int, owner_id: int):
    """Menghapus tugas dari database."""
    db_task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == owner_id).first()
    if db_task:
        db.delete(db_task)
        db.commit()
    return db_task