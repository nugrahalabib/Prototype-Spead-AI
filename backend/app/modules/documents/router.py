from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.modules.users import auth as users_auth, schemas as user_schemas
from . import schemas, services

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

documents_router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

@documents_router.get("/", response_model=List[schemas.Document])
async def read_documents_for_workspace(
    db: Session = Depends(get_db), 
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    documents = services.get_documents_by_workspace(db, workspace_id=current_user.workspace_id)
    return documents

@documents_router.get("/pending", response_model=List[schemas.Document])
async def read_pending_documents(
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa mengakses daftar ini.")
    
    documents = services.get_pending_documents(db, workspace_id=current_user.workspace_id)
    return documents

@documents_router.post("/upload", response_model=schemas.Document)
async def upload_document(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    return services.save_document(
        db=db, file=file, 
        user_id=current_user.id, 
        workspace_id=current_user.workspace_id,
        user_role=current_user.role
    )

@documents_router.post("/{document_id}/approve", response_model=schemas.Document)
async def approve_pending_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa menyetujui dokumen.")
        
    approved_document = services.approve_document(db, document_id=document_id, workspace_id=current_user.workspace_id)
    
    if not approved_document:
        raise HTTPException(status_code=404, detail="Dokumen tidak ditemukan atau tidak bisa disetujui.")
        
    return approved_document

# --- ENDPOINT INTI YANG DIPERBARUI ---
@documents_router.post("/query", response_model=schemas.QueryResponse)
async def query_documents(
    query: schemas.QueryRequest, # <-- Sekarang menerima paket data yang baru
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    # Sekarang kita meneruskan seluruh paket data 'query' dan 'current_user'
    result = services.query_documents_by_workspace(
        db=db, 
        query_data=query,
        current_user=current_user 
    )
    return result
# ------------------------------------

@documents_router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa menghapus dokumen.")
    
    deleted_document = services.delete_document(
        db=db,
        document_id=document_id,
        workspace_id=current_user.workspace_id
    )

    if not deleted_document:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Dokumen dengan ID {document_id} tidak ditemukan.")

    return