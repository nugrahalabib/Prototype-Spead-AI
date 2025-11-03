// frontend/src/components/AddSourceModal.js
"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { HiX } from "react-icons/hi";

export default function AddSourceModal({ onClose, onSaveSources }) {
  const [documents, setDocuments] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      const token = localStorage.getItem("accessToken");
      try {
        const response = await axios.get("http://localhost:8000/documents/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDocuments(response.data);
      } catch (error) {
        console.error("Gagal mengambil dokumen:", error);
        alert("Gagal memuat daftar dokumen.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  const handleSelect = (docId) => {
    const newSelection = new Set(selectedDocIds);
    if (newSelection.has(docId)) {
      newSelection.delete(docId);
    } else {
      newSelection.add(docId);
    }
    setSelectedDocIds(newSelection);
  };

  const handleSave = () => {
    const selectedDocuments = documents.filter((doc) =>
      selectedDocIds.has(doc.id)
    );
    onSaveSources(selectedDocuments);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fade-in">
      <div
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-xl flex flex-col"
        style={{ height: "70vh" }}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">
            Pilih Sumber Pengetahuan
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <HiX size={24} />
          </button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {isLoading ? (
            <p className="text-gray-400">Memuat dokumen...</p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => handleSelect(doc.id)}
                  className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedDocIds.has(doc.id)
                      ? "bg-blue-600/30"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedDocIds.has(doc.id)}
                    readOnly
                    className="h-5 w-5 rounded border-gray-500 bg-gray-800 text-blue-500 focus:ring-0"
                  />
                  <span className="ml-4 text-white">{doc.file_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end p-4 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-500 text-white mr-4"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
          >
            Tambahkan{" "}
            {selectedDocIds.size > 0 ? `(${selectedDocIds.size})` : ""} Sumber
          </button>
        </div>
      </div>
    </div>
  );
}
