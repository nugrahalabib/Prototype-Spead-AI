# backend/app/modules/conversations/services.py
from sqlalchemy.orm import Session, joinedload
from typing import List
from . import models, schemas
from app.modules.documents.services import embeddings

# --- FUNGSI DIPERBARUI: Sekarang wajib menerima module_type ---
def create_conversation(db: Session, user_id: int, workspace_id: int, module_type: models.ModuleType, title: str = "Percakapan Baru"):
    """
    Membuat sesi percakapan baru dengan "label" modul yang spesifik.
    """
    db_conversation = models.Conversation(
        title=title,
        user_id=user_id,
        workspace_id=workspace_id,
        module_type=module_type # <-- Menyimpan label modul
    )
    db.add(db_conversation)
    db.commit()
    db.refresh(db_conversation)
    return db_conversation

def add_message_to_conversation(db: Session, conversation_id: int, message: schemas.ConversationChunkCreate):
    """
    Menambahkan pesan baru dan membuat embedding-nya. (Tidak ada perubahan di sini)
    """
    message_embedding = embeddings.embed_query(message.content)
    db_chunk = models.ConversationChunk(
        conversation_id=conversation_id,
        content=message.content,
        role=message.role,
        embedding=message_embedding
    )
    db.add(db_chunk)
    db.commit()
    db.refresh(db_chunk)
    return db_chunk

# --- FUNGSI DIPERBARUI: Sekarang memfilter berdasarkan modul ---
def get_conversations_by_user_and_module(db: Session, user_id: int, module_type: models.ModuleType):
    """
    Mengambil semua percakapan milik pengguna UNTUK MODUL TERTENTU.
    """
    return db.query(models.Conversation).filter(
        models.Conversation.user_id == user_id,
        models.Conversation.module_type == module_type # <-- Filter baru
    ).order_by(models.Conversation.created_at.desc()).all()

# --- FUNGSI BARU: Untuk menemukan chat terakhir ---
def get_last_conversation_by_module(db: Session, user_id: int, module_type: models.ModuleType):
    """
    Menemukan percakapan terakhir dari seorang pengguna untuk modul tertentu.
    """
    return db.query(models.Conversation).filter(
        models.Conversation.user_id == user_id,
        models.Conversation.module_type == module_type
    ).order_by(models.Conversation.created_at.desc()).first()

def get_conversation_with_chunks(db: Session, conversation_id: int, user_id: int):
    """
    Mengambil satu percakapan spesifik beserta semua pesannya. (Tidak ada perubahan di sini)
    """
    return db.query(models.Conversation).options(
        joinedload(models.Conversation.chunks)
    ).filter(
        models.Conversation.id == conversation_id,
        models.Conversation.user_id == user_id
    ).first()

def update_conversation(db: Session, conversation_id: int, conversation_update: schemas.ConversationUpdate, user_id: int):
    """
    Memperbarui sebuah percakapan. (Tidak ada perubahan di sini)
    """
    db_conversation = db.query(models.Conversation).filter(
        models.Conversation.id == conversation_id,
        models.Conversation.user_id == user_id
    ).first()
    if db_conversation:
        update_data = conversation_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_conversation, key, value)
        db.commit()
        db.refresh(db_conversation)
    return db_conversation

def delete_conversation(db: Session, conversation_id: int, user_id: int):
    """
    Menghapus sebuah percakapan. (Tidak ada perubahan di sini)
    """
    db_conversation = db.query(models.Conversation).filter(
        models.Conversation.id == conversation_id,
        models.Conversation.user_id == user_id
    ).first()
    if db_conversation:
        db.delete(db_conversation)
        db.commit()
    return db_conversation