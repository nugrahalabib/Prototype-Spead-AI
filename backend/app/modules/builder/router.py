# backend/app/modules/builder/router.py
from fastapi import APIRouter, Depends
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

builder_router = APIRouter(
    prefix="/builder",
    tags=["Builder"]
)

@builder_router.post("/generate", response_model=schemas.BuilderResponse)
async def generate_document_endpoint(
    request: schemas.BuilderRequest,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    generated_content = services.generate_document_draft(
        db=db,
        prompt=request.prompt,
        source_ids=request.source_ids,
        template_id=request.template_id,
        web_search_enabled=request.web_search_enabled,
        # --- PERUBAHAN ADA DI SINI ---
        citation_enabled=request.citation_enabled,
        citation_style=request.citation_style,
        # ---------------------------
        workspace_id=current_user.workspace_id
    )
    return {"content": generated_content}