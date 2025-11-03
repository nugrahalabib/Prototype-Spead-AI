"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function NewTemplatePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [templateData, setTemplateData] = useState({
    name: "",
    description: "",
    category: "",
    content: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTemplateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("accessToken");
      await axios.post("http://localhost:8000/templates/", templateData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`Template "${templateData.name}" berhasil dibuat!`);
      router.push("/templates"); // Arahkan kembali ke daftar template
    } catch (error) {
      const detail =
        error.response?.data?.detail || "Terjadi kesalahan pada server.";
      alert(`Gagal membuat template: ${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="text-white max-w-2xl mx-auto">
      <Link
        href="/templates"
        className="text-blue-400 hover:underline mb-6 block"
      >
        &larr; Kembali ke Perpustakaan Template
      </Link>

      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Buat Template Baru</h1>
        <p className="text-sm text-gray-400 mb-6">
          Buat "resep" dokumen Anda di sini. Gunakan placeholder seperti `
          {{ NAMA_KLIEN }}` untuk bagian yang akan diisi secara dinamis oleh
          pengguna nanti.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-300"
            >
              Nama Template
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={templateData.name}
              onChange={handleInputChange}
              placeholder="Contoh: Laporan Proyek Mingguan"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
              required
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-300"
            >
              Deskripsi Singkat
            </label>
            <input
              type="text"
              name="description"
              id="description"
              value={templateData.description}
              onChange={handleInputChange}
              placeholder="Contoh: Template standar untuk laporan progres mingguan ke klien"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-300"
            >
              Kategori
            </label>
            <input
              type="text"
              name="category"
              id="category"
              value={templateData.category}
              onChange={handleInputChange}
              placeholder="Contoh: Laporan, Proposal, Legal"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
              required
            />
          </div>

          <div>
            <label
              htmlFor="content"
              className="block text-sm font-medium text-gray-300"
            >
              Konten Template
            </label>
            <textarea
              name="content"
              id="content"
              rows="12"
              value={templateData.content}
              onChange={handleInputChange}
              placeholder="Contoh:\n\n### Laporan Proyek Mingguan\n\n**Nama Proyek:** {{NAMA_PROYEK}}\n**Periode:** {{PERIODE_LAPORAN}}\n\n---\n\n**1. Ringkasan Progres Minggu Ini**\n{{RINGKASAN_PROGRES}}"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md font-mono text-sm"
              required
            ></textarea>
          </div>

          <div className="text-right">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-500"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
