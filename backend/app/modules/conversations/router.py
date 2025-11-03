# backend/app/modules/conversations/router.py
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.modules.users import auth as users_auth, schemas as user_schemas
from . import schemas, services, models

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

conversations_router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)

@conversations_router.post("/", response_model=schemas.Conversation, status_code=status.HTTP_201_CREATED)
async def create_new_conversation(
    conversation_create: schemas.ConversationCreate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Membuat sesi percakapan baru untuk modul spesifik.
    """
    return services.create_conversation(
        db=db, 
        user_id=current_user.id, 
        workspace_id=current_user.workspace_id,
        module_type=conversation_create.module_type,
        title=conversation_create.title
    )

@conversations_router.get("/", response_model=List[schemas.Conversation])
async def get_all_user_conversations_by_module(
    module_type: models.ModuleType,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Mengambil daftar percakapan milik pengguna, difilter berdasarkan modul.
    """
    return services.get_conversations_by_user_and_module(
        db=db, user_id=current_user.id, module_type=module_type
    )

@conversations_router.get("/latest", response_model=Optional[schemas.Conversation])
async def get_latest_user_conversation_by_module(
    module_type: models.ModuleType,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Menemukan percakapan terakhir dari pengguna untuk modul tertentu.
    """
    return services.get_last_conversation_by_module(
        db=db, user_id=current_user.id, module_type=module_type
    )

@conversations_router.get("/{conversation_id}", response_model=schemas.Conversation)
async def get_specific_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Mengambil detail satu percakapan, termasuk semua pesannya.
    """
    conversation = services.get_conversation_with_chunks(db, conversation_id=conversation_id, user_id=current_user.id)
    if not conversation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Percakapan tidak ditemukan")
    return conversation

@conversations_router.post("/{conversation_id}/messages", response_model=schemas.ConversationChunk)
async def add_new_message(
    conversation_id: int,
    message: schemas.ConversationChunkCreate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Menambahkan pesan baru ke dalam percakapan yang sudah ada.
    """
    # Verifikasi bahwa pengguna memiliki akses ke percakapan ini
    conversation = services.get_conversation_with_chunks(db, conversation_id=conversation_id, user_id=current_user.id)
    if not conversation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Percakapan tidak ditemukan")
    
    return services.add_message_to_conversation(db, conversation_id=conversation_id, message=message)

@conversations_router.put("/{conversation_id}", response_model=schemas.Conversation)
async def update_conversation(
    conversation_id: int,
    conversation_update: schemas.ConversationUpdate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Memperbarui sebuah percakapan (judul atau status 'saklar' memori).
    """
    updated_conversation = services.update_conversation(
        db, conversation_id=conversation_id, conversation_update=conversation_update, user_id=current_user.id
    )
    if not updated_conversation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Percakapan tidak ditemukan")
    return updated_conversation

@conversations_router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_a_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Menghapus percakapan.
    """
    deleted_conversation = services.delete_conversation(db, conversation_id=conversation_id, user_id=current_user.id)
    if not deleted_conversation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Percakapan tidak ditemukan")
    return