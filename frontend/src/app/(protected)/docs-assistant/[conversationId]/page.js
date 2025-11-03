'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import ConversationHistorySidebar from '@/components/ConversationHistorySidebar';
import { HiOutlineSparkles, HiChevronDown, HiChevronUp } from 'react-icons/hi';

// --- KOMPONEN BARU UNTUK MENAMPILKAN SUMBER DENGAN DROPDOWN ---
const SourceAccordion = ({ sources }) => {
    if (!sources || sources.length === 0) {
        return null;
    }

    const [isOpen, setIsOpen] = useState(false);

    // --- LOGIKA PENGELOMPOKAN DIPERBARUI ---
    const sourcesByFile = sources.reduce((acc, source) => {
        // Sekarang kita bisa langsung akses 'file_name'
        const fileName = source.file_name || 'Sumber tidak diketahui';
        if (!acc[fileName]) {
            acc[fileName] = [];
        }
        acc[fileName].push(source.content);
        return acc;
    }, {});
    // -------------------------------------

    return (
        <div className="mt-4 border-t border-gray-600 pt-3">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left text-sm font-semibold text-gray-300 hover:text-white"
            >
                <span>Sumber Jawaban ({sources.length} kutipan)</span>
                {isOpen ? <HiChevronUp /> : <HiChevronDown />}
            </button>
            {isOpen && (
                <div className="mt-2 space-y-2 animate-fade-in">
                    {Object.entries(sourcesByFile).map(([fileName, contents], index) => (
                        <details key={index} className="bg-black/20 p-2 rounded-lg" open>
                            <summary className="text-xs font-bold text-gray-400 cursor-pointer">{fileName}</summary>
                            <div className="mt-2 space-y-2">
                                {contents.map((content, idx) => (
                                     <p key={idx} className="text-xs text-gray-300 border-l-2 border-gray-500 pl-2">
                                        "{content}"
                                     </p>
                                ))}
                            </div>
                        </details>
                    ))}
                </div>
            )}
        </div>
    );
};
// -----------------------------------------------------------


export default function DocsAssistantConversationPage() {
    const router = useRouter();
    const params = useParams();
    const conversationId = params.conversationId;

    const [conversationData, setConversationData] = useState(null);
    const [chatHistory, setChatHistory] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [query, setQuery] = useState('');
    const chatEndRef = useRef(null);

    useEffect(() => {
        if (!conversationId) return;

        const fetchHistory = async () => {
            setIsLoadingHistory(true);
            try {
                const response = await axiosInstance.get(`/conversations/${conversationId}`);
                setConversationData(response.data);
                const formattedHistory = response.data.chunks.map(chunk => ({
                    type: chunk.role,
                    text: chunk.content,
                    sources: chunk.role === 'ai' ? [] : undefined // Sumber hanya relevan untuk jawaban AI baru
                }));
                setChatHistory(formattedHistory);
            } catch (error) {
                console.error("Gagal memuat percakapan:", error);
                const newChatResponse = await axiosInstance.post('/conversations/', { title: 'Percakapan Docs Assistant Baru', module_type: 'docs_assistant' });
                router.push(`/docs-assistant/${newChatResponse.data.id}`);
            } finally {
                setIsLoadingHistory(false);
            }
        };
        fetchHistory();
    }, [conversationId, router]);
    
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    const handleToggleMemory = async () => {
        if (!conversationData) return;
        const newMemoryStatus = !conversationData.cross_session_memory_enabled;
        try {
            const response = await axiosInstance.put(`/conversations/${conversationId}`, { cross_session_memory_enabled: newMemoryStatus });
            setConversationData(response.data);
        } catch (error) {
            console.error("Gagal mengubah status memori:", error);
            alert("Gagal mengubah status memori.");
        }
    };

    const handleQuerySubmit = async (e) => {
        e.preventDefault();
        if (!query.trim() || !conversationId) return;

        const userMessage = { type: 'user', text: query };
        setChatHistory(prev => [...prev, userMessage]);
        setIsThinking(true);
        setQuery('');

        try {
            await axiosInstance.post(`/conversations/${conversationId}/messages`, { content: query, role: 'user' });

            const response = await axiosInstance.post('/documents/query', { question: query, conversation_id: parseInt(conversationId), history: [] });
            
            // --- PERBAIKAN UTAMA: Simpan 'sources' secara terstruktur ---
            const aiMessage = {
                type: 'ai',
                text: response.data.answer,
                sources: response.data.sources, 
            };
            setChatHistory(prev => [...prev, aiMessage]);
            // ---------------------------------------------------------

            // Simpan HANYA teks jawaban AI ke riwayat, bukan sumbernya
            await axiosInstance.post(`/conversations/${conversationId}/messages`, {
                content: aiMessage.text,
                role: 'ai'
            });

        } catch (error) {
            console.error("Error saat bertanya ke dokumen:", error);
            const detail = error.response?.data?.detail || 'Terjadi kesalahan.';
            const errorMessage = { type: 'ai', text: `Maaf, terjadi kesalahan: ${detail}`, sources: [] };
            setChatHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsThinking(false);
        }
    };
    
    return (
        <div className="flex gap-6 h-full text-white p-6" style={{ maxHeight: 'calc(100vh - 4rem)' }}>
            <div className="flex-shrink-0">
                <ConversationHistorySidebar 
                    currentConversationId={conversationId} 
                    modulePath="/docs-assistant" 
                />
            </div>
            
            <div className="flex-1 flex flex-col overflow-hidden">
                 <div className="flex justify-between items-center mb-6 flex-shrink-0">
                    <h1 className="text-3xl font-bold">Asisten Dokumen</h1>
                     <div className="flex items-center gap-2" title="Fitur ingatan lintas sesi lebih optimal di AI Partner.">
                        <HiOutlineSparkles className="text-yellow-400" />
                        <label htmlFor="memory-toggle" className="text-xs text-gray-300 cursor-pointer">Ingatan Lintas Sesi</label>
                        <input 
                            type="checkbox" 
                            id="memory-toggle"
                            checked={conversationData?.cross_session_memory_enabled || false}
                            onChange={handleToggleMemory}
                            className="h-4 w-8 bg-gray-600 rounded-full appearance-none checked:bg-blue-500 transition-colors cursor-pointer"
                        />
                    </div>
                </div>
                <div className="flex-1 flex flex-col bg-gray-800 rounded-lg overflow-hidden">
                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                        {isLoadingHistory ? (
                            <p className="text-gray-400 text-center">Memuat percakapan...</p>
                        ) : chatHistory.length === 0 ? (
                            <div className="text-center text-gray-400 flex flex-col justify-center h-full">
                              <p>Mulai percakapan dengan bertanya tentang dokumen yang sudah Anda unggah.</p>
                            </div>
                        ) : (
                            chatHistory.map((entry, index) => (
                                <div key={index} className={`flex flex-col ${entry.type === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`p-4 rounded-lg max-w-2xl ${entry.type === 'user' ? 'bg-blue-600' : 'bg-gray-700'}`}>
                                        <MarkdownRenderer content={entry.text} />
                                        {/* --- TAMPILKAN SUMBER DI SINI --- */}
                                        <SourceAccordion sources={entry.sources} />
                                    </div>
                                </div>
                            ))
                        )}
                        {isThinking && ( <div className="flex justify-start"><div className="p-4 rounded-lg max-w-lg bg-gray-700 animate-pulse"><p>AI sedang menganalisis dokumen...</p></div></div> )}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="p-4 border-t border-gray-700">
                        <form onSubmit={handleQuerySubmit} className="flex">
                            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tanyakan apa saja tentang dokumen Anda..." className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={isThinking} />
                            <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-r-md disabled:bg-gray-500 transition-colors" disabled={isThinking}>
                                Kirim
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}