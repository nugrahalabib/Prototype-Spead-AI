# backend/app/modules/ai_partner/router.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.core.llm_loader import get_llm
from app.modules.users import auth as users_auth, schemas as user_schemas
from app.modules.workspaces import services as workspace_services
from app.modules.documents import models as document_models
from app.modules.conversations import models as conversation_models
from app.modules.documents.services import embeddings
from . import schemas

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

ai_partner_router = APIRouter(
    prefix="/ai-partner",
    tags=["AI Partner"]
)

@ai_partner_router.post("/chat", response_model=schemas.AIPartnerResponse)
async def chat_with_partner(
    request: schemas.AIPartnerRequest,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    llm = get_llm()
    user_question = request.message
    
    # Ambil data percakapan saat ini untuk memeriksa status "saklar" memori
    current_conversation = db.query(conversation_models.Conversation).filter(
        conversation_models.Conversation.id == request.conversation_id
    ).first()

    question_vector = embeddings.embed_query(user_question)

    # --- INGATAN JANGKA PANJANG (RAG) ---
    # 1. Dari Dokumen Internal
    relevant_doc_chunks = db.query(document_models.DocumentChunk).join(document_models.Document).filter(
        document_models.Document.workspace_id == current_user.workspace_id,
        document_models.Document.status == document_models.DocumentStatus.approved
    ).order_by(document_models.DocumentChunk.embedding.l2_distance(question_vector)).limit(3).all()
    document_context = "\n".join([f"Dari file '{c.document.file_name}': \"{c.content}\"" for c in relevant_doc_chunks]) if relevant_doc_chunks else ""

    # 2. Dari Percakapan Lama (Lintas Sesi), HANYA JIKA SAKLAR AKTIF
    cross_session_context = ""
    if current_conversation and current_conversation.cross_session_memory_enabled:
        relevant_convo_chunks = db.query(conversation_models.ConversationChunk).filter(
            conversation_models.ConversationChunk.conversation.has(user_id=current_user.id),
            conversation_models.ConversationChunk.conversation_id != request.conversation_id
        ).order_by(conversation_models.ConversationChunk.embedding.l2_distance(question_vector)).limit(3).all()
        cross_session_context = "\n".join([f"Dari percakapan lama berjudul '{c.conversation.title}', pernah didiskusikan: \"{c.content}\"" for c in relevant_convo_chunks]) if relevant_convo_chunks else ""

    # Ambil konteks lain
    constitution = current_user.constitution
    workspace = workspace_services.get_workspace_by_id(db, workspace_id=current_user.workspace_id)
    company_name = workspace.company_name if workspace else "Perusahaan Anda"
    core_context = workspace.core_context if workspace and workspace.core_context else ""

    # --- INGATAN JANGKA PENDEK (DARI CHAT SAAT INI) ---
    short_term_memory = "\n".join([f"{'Pengguna' if msg.role == 'user' else 'Grou AI'}: {msg.content}" for msg in request.history]) if request.history else ""

    # --- Perakitan Master Prompt Tuntas ---
    system_prompt_parts = []

    # Lapisan 1: Identitas & Aturan Utama
    system_prompt_parts.append(
        "Anda adalah Grou AI, sebuah asisten kerja AI yang cerdas, proaktif, dan kontekstual. "
        "Tugas utama Anda adalah memberdayakan pengguna dan perusahaan mereka untuk mencapai potensi tertinggi. "
        "Jika sebuah pertanyaan menyentuh area yang termasuk dalam batasan Anda, tolak dengan sopan dan sarankan pengguna untuk menghubungi departemen yang relevan. "
        "Jangan pernah menyebut diri Anda sebagai model bahasa dari Google. Anda adalah Grou AI."
    )

    # Lapisan 2: Konteks Inti Perusahaan
    if core_context:
        system_prompt_parts.append(f"Anda bekerja untuk '{company_name}'. Konteks inti perusahaan (visi, misi, dll.) adalah:\n{core_context}")

    # Lapisan 3: Konteks dari Dokumen Internal
    if document_context:
        system_prompt_parts.append(f"Konteks relevan dari dokumen-dokumen di Pusat Pengetahuan:\n{document_context}")
    
    # Lapisan 4: Ingatan Jangka Panjang dari Percakapan Lain
    if cross_session_context:
        system_prompt_parts.append(f"Ingatan relevan dari percakapan LAMA lainnya:\n{cross_session_context}")

    # Lapisan 5: Ingatan Jangka Pendek dari Percakapan Saat Ini
    if short_term_memory:
        system_prompt_parts.append(f"Berikut adalah riwayat percakapan SAAT INI untuk dilanjutkan:\n{short_term_memory}")
    
    # Lapisan 6: Konteks Pengguna & Persona
    system_prompt_parts.append(f"Anda sedang berbicara dengan '{current_user.fullName}' ({current_user.role}).")
    if constitution:
        persona_parts = []
        if constitution.role_context: persona_parts.append(f"Peran spesifik Anda: {constitution.role_context}")
        if constitution.constraints: persona_parts.append(f"PERHATIKAN BATASAN: {constitution.constraints}")
        if persona_parts: system_prompt_parts.append("\n".join(persona_parts))

    system_prompt = "\n\n---\n\n".join(system_prompt_parts)
    full_prompt = f"{system_prompt}\n\n--- Instruksi di atas adalah panduan utama Anda ---\n\nPertanyaan terbaru dari {current_user.fullName}: {user_question}\nJawaban Grou AI:"
    
    response = llm.invoke(full_prompt)
    reply_content = response.content if hasattr(response, 'content') else str(response)

    return {"reply": reply_content}