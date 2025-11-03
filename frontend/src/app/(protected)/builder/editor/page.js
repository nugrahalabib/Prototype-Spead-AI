"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";

// --- PERUBAHAN 1: Menggunakan library yang benar untuk sisi klien ---
// 'html-docx-js' dirancang untuk browser, sedangkan 'html-to-docx' untuk server.
import { asBlob } from "html-docx-js";
import { saveAs } from "file-saver";
// --------------------------------------------------------------------

// Lazy load ReactQuill untuk menghindari masalah SSR (Server-Side Rendering)
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

export default function EditorPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [generatedContent, setGeneratedContent] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    // Cek otentikasi sederhana
    const token = localStorage.getItem("accessToken");
    if (!token) {
      router.push("/login");
      return;
    }

    // Ambil konten yang dihasilkan dari halaman sebelumnya melalui sessionStorage
    const content = sessionStorage.getItem("generatedDocumentContent");
    if (!content) {
      // PERBAIKAN: Mengganti alert() dengan console.error untuk pengalaman yang lebih baik
      console.error("Tidak ada konten untuk diedit. Mengarahkan kembali ke builder.");
      // TODO: Ganti console.error ini dengan notifikasi toast yang elegan
      router.push("/builder");
    } else {
      setGeneratedContent(content);
    }
    setIsLoading(false);
  }, [router]);

  // --- PERUBAHAN 2: Menyesuaikan fungsi ekspor dengan library baru ---
  const handleExport = async () => {
    if (!generatedContent) {
      console.error("Tidak ada konten untuk diekspor.");
      // TODO: Tampilkan notifikasi toast "Tidak ada konten"
      return;
    }

    setIsExporting(true);
    try {
      // Library 'html-docx-js' mengekspor fungsi 'asBlob' secara langsung.
      // Kita langsung memanggilnya dengan konten HTML sebagai argumen.
      const data = await asBlob(generatedContent);

      // Menggunakan file-saver untuk memicu unduhan di browser
      saveAs(data, "dokumen-dari-grou-ai.docx");
    } catch (error) {
      console.error("Gagal mengekspor dokumen:", error);
      // TODO: Ganti console.error ini dengan notifikasi toast error
    } finally {
      setIsExporting(false);
    }
  };
  // ------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex w-full h-screen items-center justify-center text-white">
        Memuat editor...
      </div>
    );
  }

  return (
    <div
      className="flex flex-col h-full text-white"
      style={{ maxHeight: "calc(100vh - 4rem)" }} // Pastikan tidak melebihi tinggi viewport
    >
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <h1 className="text-2xl md:text-3xl font-bold">Editor Dokumen</h1>
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          {isExporting ? "Mengekspor..." : "Ekspor ke .docx"}
        </button>
      </div>

      {/* Wrapper untuk ReactQuill agar styling dan ukuran lebih terkontrol */}
      <div className="flex-grow bg-white text-gray-900 rounded-lg overflow-hidden">
        <ReactQuill
          theme="snow"
          value={generatedContent}
          onChange={setGeneratedContent}
          className="w-full h-full"
          // Styling inline untuk memastikan editor mengisi area wrapper dengan benar
          style={{ height: "100%" }}
          modules={{
            toolbar: [
              [{ header: "1" }, { header: "2" }, { font: [] }],
              [{ size: [] }],
              ["bold", "italic", "underline", "strike", "blockquote"],
              [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
              ["link", "image", "video"],
              ["clean"],
            ],
          }}
        />
      </div>
    </div>
  );
}
