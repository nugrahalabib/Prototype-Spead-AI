'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import UploadModal from '@/components/UploadModal';
import { useAuth } from '@/context/AuthContext';
import { HiX, HiPencil, HiLightBulb, HiCheckCircle, HiXCircle } from 'react-icons/hi';

// Komponen Modal Edit Konteks Inti
const EditContextModal = ({ initialContext, onClose, onSave }) => {
    const [context, setContext] = useState(initialContext || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(context);
        } catch (error) {
            // Error ditangani di fungsi induk
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-white">Edit Konteks Inti Perusahaan</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><HiX size={24} /></button>
                </div>
                <div className="p-6">
                    <p className="text-sm text-gray-400 mb-4">Informasi ini adalah "ingatan" utama yang akan digunakan AI di seluruh aplikasi. Perbarui visi, misi, atau daftar produk Anda di sini.</p>
                    <textarea value={context} onChange={(e) => setContext(e.target.value)} rows="12" className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 resize-y font-mono text-sm" placeholder="Tulis atau tempel informasi inti di sini..."></textarea>
                </div>
                <div className="flex justify-end p-4 border-t border-gray-700">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-500 text-white mr-4">Batal</button>
                    <button onClick={handleSave} disabled={isSaving} className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:bg-gray-500">{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
                </div>
            </div>
        </div>
    );
};

export default function KnowledgeHubPage() {
    const router = useRouter();
    const { user: currentUser, loading: authLoading } = useAuth();
    const [documents, setDocuments] = useState([]);
    const [pendingDocuments, setPendingDocuments] = useState([]);
    const [workspace, setWorkspace] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isEditContextModalOpen, setIsEditContextModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('approved');

    useEffect(() => {
        if (!authLoading && !currentUser) {
            router.push('/login');
            return;
        }

        if (currentUser) {
            const fetchData = async () => {
                setIsLoading(true);
                try {
                    const requests = [
                        axiosInstance.get('/documents/'),
                        axiosInstance.get('/workspaces/me')
                    ];
                    if (currentUser.role === 'admin') {
                        requests.push(axiosInstance.get('/documents/pending'));
                    }
                    
                    const responses = await Promise.all(requests);
                    setDocuments(responses[0].data);
                    setWorkspace(responses[1].data);
                    if (currentUser.role === 'admin') {
                        setPendingDocuments(responses[2].data);
                    }
                } catch (error) {
                    console.error("Gagal mengambil data:", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [currentUser, authLoading, router]);

    const handleUploadSuccess = (newDocument) => {
        if (currentUser?.role === 'admin') {
            // Langsung tambahkan ke daftar dokumen yang disetujui
            setDocuments(prevDocs => [newDocument, ...prevDocs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        } else {
            // Beri tahu member bahwa dokumen sedang ditinjau
            alert("Dokumen berhasil diunggah dan sedang menunggu persetujuan Admin.");
        }
    };

    const handleDeleteDocument = async (docId, docName) => {
        if (window.confirm(`Anda yakin ingin menghapus dokumen "${docName}"?`)) {
            try {
                await axiosInstance.delete(`/documents/${docId}`);
                setDocuments(prevDocs => prevDocs.filter(doc => doc.id !== docId));
                alert(`Dokumen "${docName}" berhasil dihapus.`);
            } catch (error) {
                const detail = error.response?.data?.detail || 'Gagal menghapus dokumen.';
                alert(`Error: ${detail}`);
            }
        }
    };

    const handleSaveCoreContext = async (newContext) => {
        try {
            const response = await axiosInstance.put('/workspaces/me/core-context', { core_context: newContext });
            setWorkspace(response.data);
            setIsEditContextModalOpen(false);
            alert("Konteks Inti berhasil diperbarui!");
        } catch (error) {
            const detail = error.response?.data?.detail || 'Terjadi kesalahan.';
            alert(`Gagal menyimpan: ${detail}`);
            throw error;
        }
    };
    
    const handleApprove = async (docId, docName) => {
        try {
            const response = await axiosInstance.post(`/documents/${docId}/approve`);
            setPendingDocuments(prev => prev.filter(doc => doc.id !== docId));
            setDocuments(prev => [response.data, ...prev].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
            alert(`Dokumen "${docName}" telah disetujui.`);
        } catch (error) {
            alert("Gagal menyetujui dokumen.");
        }
    };

    const handleReject = async (docId, docName) => {
        if (window.confirm(`Anda yakin ingin menolak dan menghapus dokumen "${docName}"?`)) {
            try {
                await axiosInstance.delete(`/documents/${docId}`);
                setPendingDocuments(prev => prev.filter(doc => doc.id !== docId));
                alert(`Dokumen "${docName}" telah ditolak dan dihapus.`);
            } catch (error) {
                alert("Gagal menolak dokumen.");
            }
        }
    };

    if (isLoading || authLoading) {
        return <div className="flex h-full items-center justify-center text-white">Memuat Pusat Pengetahuan...</div>;
    }

    const formatDate = (dateString) => new Date(dateString).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <>
            <main className="text-white p-6">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold">Pusat Pengetahuan</h1>
                    <button onClick={() => setIsUploadModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        + Tambah Dokumen
                    </button>
                </div>

                {currentUser?.role === 'admin' && (
                    <div className="bg-gray-800 rounded-lg shadow p-6 mb-8 border border-blue-500/50">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <HiLightBulb className="text-yellow-400" /> Konteks Inti Perusahaan
                                </h2>
                                <p className="text-sm text-gray-400 mt-1">Ini adalah "ingatan" utama AI Anda yang diambil dari proses onboarding.</p>
                            </div>
                            <button onClick={() => setIsEditContextModalOpen(true)} className="flex items-center gap-2 text-sm bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-3 rounded-md">
                                <HiPencil /> Edit
                            </button>
                        </div>
                        <div className="mt-4 text-sm text-gray-300 bg-black/20 p-4 rounded-md max-h-24 overflow-y-auto">
                            <pre className="whitespace-pre-wrap font-sans">{workspace?.core_context || "Belum ada konteks manual yang ditambahkan."}</pre>
                        </div>
                    </div>
                )}

                {currentUser?.role === 'admin' && (
                    <div className="mb-6 flex border-b border-gray-700">
                        <button onClick={() => setActiveTab('approved')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'approved' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}>
                            Dokumen Disetujui ({documents.length})
                        </button>
                        <button onClick={() => setActiveTab('pending')} className={`py-2 px-4 text-sm font-medium relative ${activeTab === 'pending' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}>
                            Menunggu Persetujuan
                            {pendingDocuments.length > 0 && 
                                <span className="absolute top-1 right-0 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{pendingDocuments.length}</span>
                            }
                        </button>
                    </div>
                )}

                <div className="bg-gray-800 rounded-lg shadow">
                    {(activeTab === 'approved' || currentUser?.role !== 'admin') && (
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4">Nama File</th>
                                    <th className="p-4">Ditambahkan Oleh</th>
                                    <th className="p-4">Tanggal Unggah</th>
                                    {currentUser?.role === 'admin' && <th className="p-4">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map((doc) => (
                                    <tr key={doc.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        {/* --- PERBAIKAN UTAMA ADA DI SINI --- */}
                                        <td className="p-4">{doc.original_file_name}</td>
                                        {/* --------------------------------- */}
                                        <td className="p-4">{doc.uploader?.fullName || 'N/A'}</td>
                                        <td className="p-4 text-sm text-gray-400">{formatDate(doc.created_at)}</td>
                                        {currentUser?.role === 'admin' && (
                                            <td className="p-4">
                                                <button onClick={() => handleDeleteDocument(doc.id, doc.original_file_name)} className="text-red-500 hover:text-red-400 hover:underline">Hapus</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {activeTab === 'pending' && currentUser?.role === 'admin' && (
                         <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4">Nama File</th>
                                    <th className="p-4">Diajukan Oleh</th>
                                    <th className="p-4">Tanggal Pengajuan</th>
                                    <th className="p-4">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingDocuments.map((doc) => (
                                    <tr key={doc.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                        {/* --- PERBAIKAN UTAMA ADA DI SINI JUGA --- */}
                                        <td className="p-4">{doc.original_file_name}</td>
                                        {/* -------------------------------------- */}
                                        <td className="p-4">{doc.uploader?.fullName || 'N/A'}</td>
                                        <td className="p-4 text-sm text-gray-400">{formatDate(doc.created_at)}</td>
                                        <td className="p-4 flex gap-4">
                                            <button onClick={() => handleApprove(doc.id, doc.original_file_name)} className="flex items-center gap-1 text-green-500 hover:underline"><HiCheckCircle /> Setujui</button>
                                            <button onClick={() => handleReject(doc.id, doc.original_file_name)} className="flex items-center gap-1 text-red-500 hover:underline"><HiXCircle /> Tolak</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </main>
            
            {isUploadModalOpen && <UploadModal onClose={() => setIsUploadModalOpen(false)} onUploadSuccess={handleUploadSuccess} />}
            {isEditContextModalOpen && <EditContextModal initialContext={workspace?.core_context} onClose={() => setIsEditContextModalOpen(false)} onSave={handleSaveCoreContext} />}
        </>
    );
}
