import shutil
import os
import uuid
from sqlalchemy.orm import Session, joinedload
from fastapi import UploadFile, HTTPException
from . import models, schemas

# LangChain & AI imports
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from huggingface_hub import snapshot_download
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from app.core.llm_loader import get_llm

from app.modules.users.schemas import User as UserSchema
from app.modules.workspaces import services as workspace_services
from app.modules.conversations import models as conversation_models

UPLOAD_DIRECTORY = "/app/uploads"

# Path to the model directory
model_dir = "backend/models/all-MiniLM-L6-v2"

# Check if the model exists, if not, download it
if not os.path.exists(model_dir):
    print(f"Model not found at {model_dir}, downloading...")
    snapshot_download(
        repo_id="sentence-transformers/all-MiniLM-L6-v2",
        local_dir=model_dir,
        local_dir_use_symlinks=False
    )
    print("Model downloaded successfully.")

embeddings = HuggingFaceEmbeddings(
    model_name=model_dir,
    model_kwargs={'device': 'cpu'},
    encode_kwargs={'normalize_embeddings': False}
)

def get_documents_by_workspace(db: Session, workspace_id: int, skip: int = 0, limit: int = 100):
    """
    Mengambil dokumen yang SUDAH DISETUJUI, diurutkan dari yang paling baru.
    """
    return db.query(models.Document).options(
        joinedload(models.Document.uploader)
    ).filter(
        models.Document.workspace_id == workspace_id,
        models.Document.status == models.DocumentStatus.approved
    ).order_by(
        models.Document.created_at.desc()
    ).offset(skip).limit(limit).all()

def _index_document(db: Session, file_path: str, document_id: int):
    # Fungsi ini tidak ada perubahan
    print(f"Memulai indexing untuk dokumen: {file_path}")
    try:
        loader = PyPDFLoader(file_path)
        pages = loader.load()
        full_text = "".join(page.page_content for page in pages)
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
        chunks = text_splitter.split_text(full_text)
        
        for chunk_text in chunks:
            vector = embeddings.embed_query(chunk_text)
            db_chunk = models.DocumentChunk(
                content=chunk_text, embedding=vector, document_id=document_id
            )
            db.add(db_chunk)
        
        db.commit()
        print(f"Indexing selesai untuk dokumen ID: {document_id}")
    except Exception as e:
        print(f"Error saat indexing: {e}")
        db.rollback()

def save_document(db: Session, file: UploadFile, user_id: int, workspace_id: int, user_role: str):
    # Fungsi ini tidak ada perubahan
    temp_dir = os.path.join(UPLOAD_DIRECTORY, "tmp")
    os.makedirs(temp_dir, exist_ok=True)
    original_filename = file.filename
    file_extension = os.path.splitext(original_filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    temp_file_path = os.path.join(temp_dir, unique_filename)

    try:
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menyimpan file sementara: {e}")

    initial_status = models.DocumentStatus.approved if user_role == 'admin' else models.DocumentStatus.pending_approval
    
    db_document = models.Document(
        file_name=unique_filename,
        original_file_name=original_filename,
        uploader_id=user_id,
        workspace_id=workspace_id,
        status=initial_status
    )
    db.add(db_document)
    
    try:
        db.commit()
        db.refresh(db_document)
    except Exception as e:
        os.remove(temp_file_path)
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Gagal menyimpan catatan dokumen ke database: {e}")

    final_file_path = os.path.join(UPLOAD_DIRECTORY, unique_filename)
    shutil.move(temp_file_path, final_file_path)
    _index_document(db=db, file_path=final_file_path, document_id=db_document.id)
    return db_document

def delete_document(db: Session, document_id: int, workspace_id: int):
    # Fungsi ini tidak ada perubahan
    db_document = db.query(models.Document).filter(
        models.Document.id == document_id, models.Document.workspace_id == workspace_id
    ).first()
    if not db_document:
        return None
    file_path = os.path.join(UPLOAD_DIRECTORY, db_document.file_name)
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
    except Exception as e:
        print(f"Gagal menghapus file fisik: {e}")
        raise HTTPException(status_code=500, detail="Gagal menghapus file fisik di server.")
    db.delete(db_document)
    db.commit()
    return db_document

def get_pending_documents(db: Session, workspace_id: int):
    # Fungsi ini tidak ada perubahan
    return db.query(models.Document).options(joinedload(models.Document.uploader)).filter(
        models.Document.workspace_id == workspace_id, models.Document.status == models.DocumentStatus.pending_approval
    ).order_by(models.Document.created_at.asc()).all()

def approve_document(db: Session, document_id: int, workspace_id: int):
    # Fungsi ini tidak ada perubahan
    db_document = db.query(models.Document).filter(
        models.Document.id == document_id, models.Document.workspace_id == workspace_id
    ).first()
    if db_document and db_document.status == models.DocumentStatus.pending_approval:
        db_document.status = models.DocumentStatus.approved
        db.commit()
        db.refresh(db_document)
        return db_document
    return None

# --- FUNGSI INTI YANG DIPERBAIKI SECARA TUNTAS ---
def query_documents_by_workspace(db: Session, query_data: schemas.QueryRequest, current_user: UserSchema):
    llm = get_llm()
    question = query_data.question
    conversation_id = query_data.conversation_id
    history = query_data.history

    current_conversation = db.query(conversation_models.Conversation).filter(conversation_models.Conversation.id == conversation_id).first()
    question_vector = embeddings.embed_query(question)

    relevant_doc_chunks = db.query(models.DocumentChunk).join(models.Document).options(
        joinedload(models.DocumentChunk.document)
    ).filter(
        models.Document.workspace_id == current_user.workspace_id,
        models.Document.status == models.DocumentStatus.approved
    ).order_by(
        models.DocumentChunk.embedding.l2_distance(question_vector)
    ).limit(5).all()
    
    if not relevant_doc_chunks:
        return {"answer": "Maaf, saya tidak dapat menemukan informasi yang relevan di dalam dokumen Anda untuk menjawab pertanyaan ini.", "sources": []}
    
    document_context = "\n".join([f"Dari file '{c.document.original_file_name}': \"{c.content}\"" for c in relevant_doc_chunks])
    
    constitution = current_user.constitution
    workspace = workspace_services.get_workspace_by_id(db, workspace_id=current_user.workspace_id)
    company_name = workspace.company_name if workspace else "Perusahaan Anda"
    core_context = workspace.core_context if workspace and workspace.core_context else ""
    short_term_memory = "\n".join([f"{'Pengguna' if msg.role == 'user' else 'Grou AI'}: {msg.content}" for msg in history]) if history else ""

    system_prompt_parts = [
        "Anda adalah Grou AI, seorang Analis Dokumen spesialis...", # Diringkas
    ]
    if core_context: system_prompt_parts.append(f"Anda bekerja untuk '{company_name}'. Konteks inti perusahaan:\n{core_context}")
    if short_term_memory: system_prompt_parts.append(f"--- RIWAYAT PERCAKAPAN SAAT INI ---\n{short_term_memory}")
    system_prompt_parts.append(f"Anda sedang membantu '{current_user.fullName}' ({current_user.role}).")
    if constitution and constitution.constraints: system_prompt_parts.append(f"PERHATIKAN BATASAN: {constitution.constraints}")

    system_prompt = "\n\n".join(system_prompt_parts)
    final_template = f"""{system_prompt}

    --- KONTEKS UTAMA DARI DOKUMEN (SUMBER KEBENARAN) ---
    {{context}}
    --- AKHIR KONTEKS ---

    Berdasarkan konteks di atas, jawablah pertanyaan berikut dari pengguna:
    Pertanyaan: {{question}}
    """
    
    prompt = ChatPromptTemplate.from_template(final_template)
    
    # --- KODE YANG RUSAK SEBELUMNYA TELAH DIGANTI DENGAN YANG BENAR ---
    chain = (
        {"context": lambda x: document_context, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    answer = chain.invoke(question)

    # Pastikan kita mengembalikan data sesuai skema 'SourceChunk'
    formatted_sources = []
    for chunk in relevant_doc_chunks:
        formatted_sources.append({
            "content": chunk.content,
            "original_file_name": chunk.document.original_file_name
        })

    return {"answer": answer, "sources": formatted_sources}
# -----------------------------------------

