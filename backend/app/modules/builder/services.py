# backend/app/modules/builder/services.py
import os
from sqlalchemy.orm import Session
from typing import Optional
from app.modules.documents.models import DocumentChunk
from app.core.llm_loader import get_llm
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from fastapi import HTTPException

# Import service template untuk mengambil data template
from app.modules.templates import services as templates_services
from tavily import TavilyClient

tavily_api_key = os.getenv("TAVILY_API_KEY")
tavily_client = TavilyClient(api_key=tavily_api_key) if tavily_api_key else None


def generate_document_draft(
    db: Session, 
    prompt: str, 
    source_ids: list[int], 
    template_id: Optional[int], 
    web_search_enabled: bool, 
    citation_enabled: bool,
    citation_style: str,
    workspace_id: int
):
    llm = get_llm()
    internal_context = ""
    template_content = ""
    web_context = ""

    if web_search_enabled:
        if not tavily_client:
            print("PERINGATAN: Pencarian web diaktifkan tetapi TAVILY_API_KEY tidak ditemukan di .env")
            web_context = "Pencarian web gagal: API Key tidak terkonfigurasi."
        else:
            try:
                search_result = tavily_client.search(query=prompt, search_depth="advanced")
                # Sertakan URL di dalam konteks agar AI tahu sumbernya
                web_context_parts = []
                for result in search_result['results']:
                    web_context_parts.append(f"Sumber: {result['url']}\nKonten: {result['content']}")
                web_context = "\n\n---\n\n".join(web_context_parts)
            except Exception as e:
                print(f"Error saat melakukan pencarian Tavily: {e}")
                web_context = f"Pencarian web gagal: {e}"

    if template_id:
        template_obj = templates_services.get_template_by_id(db, template_id=template_id, workspace_id=workspace_id)
        if template_obj:
            template_content = template_obj.content

    if source_ids:
        relevant_chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id.in_(source_ids)).all()
        # Sertakan nama file dokumen induk untuk sitasi internal
        internal_context_parts = []
        # Gunakan dict untuk mengelompokkan chunks berdasarkan nama file dokumen
        chunks_by_doc = {}
        for chunk in relevant_chunks:
            # Asumsi relasi 'document' sudah di-load atau bisa diakses
            if chunk.document.file_name not in chunks_by_doc:
                chunks_by_doc[chunk.document.file_name] = []
            chunks_by_doc[chunk.document.file_name].append(chunk.content)
        
        for file_name, contents in chunks_by_doc.items():
            full_content = " ".join(contents)
            internal_context_parts.append(f"Nama File: {file_name}\nKonten: {full_content}")
        internal_context = "\n\n---\n\n".join(internal_context_parts)

    # --- BAGIAN PALING PENTING: PROMPT ENGINEERING UNTUK SITASI ---
    
    citation_instructions = ""
    if citation_enabled:
        citation_instructions = f"""
        ATURAN SITASI (SANGAT PENTING):
        1.  Saat Anda menggunakan informasi dari "HASIL RISET WEB", Anda WAJIB menyisipkan penanda footnote numerik seperti `[1]`, `[2]`, dst., di akhir kalimat atau klausa yang relevan.
        2.  Di bagian PALING AKHIR dari seluruh dokumen, buatlah sebuah bagian baru dengan judul `## Daftar Pustaka`.
        3.  Di bawah judul tersebut, daftarkan semua sumber web yang Anda gunakan, sesuai dengan nomor footnotenya. Format setiap entri sesuai dengan gaya sitasi "{citation_style.upper()}".
        4.  Saat Anda menggunakan informasi dari "KONTEKS INTERNAL", di bagian PALING AKHIR dokumen (setelah Daftar Pustaka), buatlah bagian baru dengan judul `## Referensi Internal`.
        5.  Di bawah judul tersebut, untuk setiap file internal yang Anda gunakan, cantumkan `Nama File`-nya dan kutipan kalimat persis dari `Konten` yang Anda rujuk.
        """

    final_prompt_template = ChatPromptTemplate.from_template(
        """
        Anda adalah seorang asisten penulis dan periset akademik yang sangat teliti.
        Tugas Anda adalah membuat draf dokumen yang komprehensif berdasarkan instruksi, template, dan sumber-sumber yang disediakan.
        
        {citation_instructions}

        Berikut adalah sumber-sumber informasi yang bisa Anda gunakan:

        --- HASIL RISET WEB ---
        {web_context}
        --- AKHIR RISET WEB ---

        --- KONTEKS INTERNAL (DARI PUSAT PENGETAHUAN) ---
        {internal_context}
        --- AKHIR KONTEKS INTERNAL ---

        Gunakan struktur dari template berikut jika disediakan:
        --- TEMPLATE ---
        {template}
        --- AKHIR TEMPLATE ---

        Berikut adalah instruksi utama dari pengguna:
        --- INSTRUKSI PENGGUNA ---
        {prompt}
        --- AKHIR INSTRUKSI PENGGUNA ---

        Silakan hasilkan draf dokumen yang lengkap, akurat, dan terstruktur dengan baik dalam format Markdown, dengan mematuhi semua aturan sitasi jika diaktifkan.
        """
    )

    chain = final_prompt_template | llm | StrOutputParser()
    
    generated_content = chain.invoke({
        "citation_instructions": citation_instructions,
        "web_context": web_context if web_context else "Tidak relevan.",
        "internal_context": internal_context if internal_context else "Tidak relevan.",
        "template": template_content if template_content else "Tidak ada.",
        "prompt": prompt
    })

    return generated_content