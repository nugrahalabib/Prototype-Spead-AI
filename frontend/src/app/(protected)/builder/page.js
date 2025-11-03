"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  HiOutlineDocumentText,
  HiOutlinePhotograph,
  HiOutlinePresentationChartBar,
  HiUpload,
  HiPaperClip,
} from "react-icons/hi";
import AddSourceModal from "@/components/AddSourceModal";

// Komponen TemplateSelector tetap sama persis
const TemplateSelector = ({ onSelectTemplate }) => {
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTemplates = async () => {
      const token = localStorage.getItem("accessToken");
      try {
        const response = await axios.get("http://localhost:8000/templates/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTemplates(response.data);
      } catch (error) {
        console.error("Gagal mengambil template:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  if (isLoading) return <p className="text-gray-400">Memuat template...</p>;

  return (
    <div className="w-full bg-gray-800 rounded-lg p-6 mt-8 animate-fade-in">
      <h2 className="text-2xl font-bold mb-4">Pilih Template</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {templates.map((template) => (
          <div
            key={template.id}
            onClick={() => onSelectTemplate(template)}
            className="p-4 bg-gray-700 rounded-lg cursor-pointer hover:bg-blue-600/30 border border-transparent hover:border-blue-500"
          >
            <h3 className="font-bold">{template.name}</h3>
            <p className="text-sm text-gray-400">{template.description}</p>
          </div>
        ))}
      </div>
      <button
        onClick={() => onSelectTemplate(null)}
        className="text-blue-400 hover:underline"
      >
        atau mulai dengan kanvas kosong →
      </button>
    </div>
  );
};

export default function BuilderPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [documentType, setDocumentType] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(undefined);
  const [prompt, setPrompt] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSources, setSelectedSources] = useState([]);

  // State isGenerating tidak lagi dibutuhkan di sini

  const [citationEnabled, setCitationEnabled] = useState(false);
  const [citationStyle, setCitationStyle] = useState("apa");
  const [isCitationMenuOpen, setIsCitationMenuOpen] = useState(false);
  const citationMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        citationMenuRef.current &&
        !citationMenuRef.current.contains(event.target)
      ) {
        setIsCitationMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [citationMenuRef]);

  // --- FUNGSI GENERATE SEKARANG HANYA MENYIAPKAN DAN MENGALIHKAN ---
  const handleGenerate = () => {
    const source_ids = selectedSources.map((s) => s.id);

    const generationJob = {
      prompt,
      source_ids,
      template_id: selectedTemplate ? selectedTemplate.id : null,
      web_search_enabled: true, // Untuk sementara kita buat true
      citation_enabled: citationEnabled,
      citation_style: citationStyle,
    };

    // Simpan "pekerjaan" ke sessionStorage
    sessionStorage.setItem("generationJob", JSON.stringify(generationJob));

    // Hapus konten lama (jika ada) dan arahkan ke editor
    sessionStorage.removeItem("generatedDocumentContent");
    router.push("/builder/editor");
  };
  // -----------------------------------------------------------------

  const handleTypeSelect = (type) => {
    setDocumentType(type);
    setStep(2);
  };
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setStep(3);
    if (template && template.content) {
      setPrompt(template.content);
    }
  };
  const handleSaveSources = (sources) => {
    setSelectedSources(sources);
  };
  const cardBaseStyle =
    "border-2 rounded-lg p-6 text-center cursor-pointer transition-all duration-200";
  const cardInactiveStyle =
    "border-gray-700 bg-gray-800 hover:border-blue-500 hover:bg-gray-700";
  const cardActiveStyle = "border-blue-500 bg-blue-900/50 ring-2 ring-blue-500";

  return (
    <>
      <div className="text-white flex flex-col items-center w-full max-w-4xl mx-auto py-8">
        <h1 className="text-4xl font-bold mb-8">Apa yang ingin Kamu buat?</h1>
        {/* ... sisa JSX di sini tetap sama persis ... */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-8">
          <div
            onClick={() => handleTypeSelect("word")}
            className={`${cardBaseStyle} ${
              documentType === "word" ? cardActiveStyle : cardInactiveStyle
            }`}
          >
            <HiOutlineDocumentText className="mx-auto text-4xl mb-3 text-blue-400" />
            <h2 className="font-semibold">Dokumen Word</h2>
          </div>
          <div
            onClick={() => alert("Fitur Dokumen Grafis akan segera hadir!")}
            className={`${cardBaseStyle} ${cardInactiveStyle} opacity-50 cursor-not-allowed`}
          >
            <HiOutlinePhotograph className="mx-auto text-4xl mb-3 text-gray-500" />
            <h2 className="font-semibold">Dokumen Grafis</h2>
            <span className="text-xs text-yellow-400">Segera Hadir</span>
          </div>
          <div
            onClick={() => alert("Fitur Presentasi akan segera hadir!")}
            className={`${cardBaseStyle} ${cardInactiveStyle} opacity-50 cursor-not-allowed`}
          >
            <HiOutlinePresentationChartBar className="mx-auto text-4xl mb-3 text-gray-500" />
            <h2 className="font-semibold">Presentasi</h2>
            <span className="text-xs text-yellow-400">Segera Hadir</span>
          </div>
        </div>

        {step >= 2 && (
          <TemplateSelector onSelectTemplate={handleTemplateSelect} />
        )}

        {step === 3 && (
          <div className="w-full mt-8 animate-fade-in">
            <div className="flex flex-wrap justify-center items-center gap-4 w-full mb-6 p-2 bg-gray-800 rounded-lg">
              <button
                className={`text-sm px-3 py-1 rounded transition-colors bg-blue-600 text-white`}
              >
                Pencarian Web: Aktif
              </button>
              <button className="text-sm px-3 py-1 rounded bg-gray-700 hover:bg-gray-600">
                Bahasa: Otomatis
              </button>
              <button className="text-sm px-3 py-1 rounded bg-gray-700 hover:bg-gray-600">
                Panjang: Auto
              </button>

              <div ref={citationMenuRef} className="relative">
                <button
                  onClick={() => setIsCitationMenuOpen(!isCitationMenuOpen)}
                  className={`text-sm px-3 py-1 rounded transition-colors ${
                    citationEnabled
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  Sitasi: {citationEnabled ? "Aktif" : "Non-Aktif"}
                </button>
                {isCitationMenuOpen && (
                  <div className="absolute top-full mt-2 w-48 bg-gray-700 rounded-lg shadow-lg p-2 z-10">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="citation-toggle"
                        className="text-white text-sm"
                      >
                        Aktifkan Sitasi
                      </label>
                      <input
                        type="checkbox"
                        id="citation-toggle"
                        checked={citationEnabled}
                        onChange={() => setCitationEnabled(!citationEnabled)}
                        className="h-4 w-8 bg-gray-600 rounded-full appearance-none checked:bg-blue-500 transition-colors"
                      />
                    </div>
                    {citationEnabled && (
                      <div className="mt-2">
                        <label
                          htmlFor="citation-style"
                          className="block text-white text-xs mb-1"
                        >
                          Gaya Sitasi
                        </label>
                        <select
                          id="citation-style"
                          value={citationStyle}
                          onChange={(e) => setCitationStyle(e.target.value)}
                          className="w-full text-xs px-2 py-1 bg-gray-600 border border-gray-500 rounded-md"
                        >
                          <option value="apa">APA</option>
                          <option value="harvard">Harvard</option>
                          <option value="mla">MLA</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-800 rounded-lg p-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Deskripsikan idemu secara detail, atau sempurnakan template yang ada..."
                className="w-full h-32 bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none text-lg"
              />
              <div className="flex flex-wrap gap-2 my-2">
                {selectedSources.map((source) => (
                  <div
                    key={source.id}
                    className="flex items-center gap-2 bg-gray-700/50 text-xs px-2 py-1 rounded-full"
                  >
                    <HiPaperClip />
                    {source.file_name}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm font-semibold"
                >
                  <HiUpload />
                  {selectedSources.length > 0
                    ? `Ubah Sumber (${selectedSources.length})`
                    : "Tambah Sumber"}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                  Buat →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {isModalOpen && (
        <AddSourceModal
          onClose={() => setIsModalOpen(false)}
          onSaveSources={handleSaveSources}
        />
      )}
    </>
  );
}
