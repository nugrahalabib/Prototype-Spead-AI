"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { HiPlus } from "react-icons/hi";

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTemplates = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        router.push("/login");
        return;
      }
      try {
        const response = await axios.get("http://localhost:8000/templates/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTemplates(response.data);
      } catch (error) {
        console.error("Gagal mengambil daftar template:", error);
        alert("Gagal memuat data template.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTemplates();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-white">
        Memuat template...
      </div>
    );
  }

  // Nanti kita akan kelompokkan berdasarkan level (resmi, tim, pribadi)
  const officialTemplates = templates.filter((t) => t.level === "official");
  const teamTemplates = templates.filter((t) => t.level === "team");
  const personalTemplates = templates.filter((t) => t.level === "personal");

  return (
    <div className="text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Perpustakaan Template</h1>
        <Link
          href="/templates/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
        >
          <HiPlus />
          Buat Template Baru
        </Link>
      </div>

      {/* Di sini kita bisa tambahkan logika untuk menampilkan template berdasarkan level */}
      <div className="space-y-8">
        {/* Bagian Template Resmi */}
        <div>
          <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">
            Template Resmi
          </h2>
          {officialTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {officialTemplates.map((template) => (
                <div key={template.id} className="bg-gray-800 p-4 rounded-lg">
                  <h3 className="font-bold">{template.name}</h3>
                  <p className="text-sm text-gray-400">
                    {template.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Belum ada template resmi.</p>
          )}
        </div>

        {/* Bagian Template Tim */}
        <div>
          <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">
            Template Tim
          </h2>
          {teamTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamTemplates.map((template) => (
                <div key={template.id} className="bg-gray-800 p-4 rounded-lg">
                  <h3 className="font-bold">{template.name}</h3>
                  <p className="text-sm text-gray-400">
                    {template.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Belum ada template tim.</p>
          )}
        </div>

        {/* Bagian Template Pribadi */}
        <div>
          <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">
            Template Pribadi Saya
          </h2>
          {personalTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {personalTemplates.map((template) => (
                <div key={template.id} className="bg-gray-800 p-4 rounded-lg">
                  <h3 className="font-bold">{template.name}</h3>
                  <p className="text-sm text-gray-400">
                    {template.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              Anda belum membuat template pribadi.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
