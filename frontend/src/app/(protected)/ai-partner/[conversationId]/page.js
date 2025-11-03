'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import ConversationHistorySidebar from '@/components/ConversationHistorySidebar'; 
import { HiOutlineSparkles } from 'react-icons/hi';

export default function AIPartnerConversationPage() {
    const router = useRouter();
    const params = useParams();
    const conversationId = params.conversationId;

    const [conversationData, setConversationData] = useState(null); // Menyimpan info & status chat
    const [chatHistory, setChatHistory] = useState([]);
    const [isThinking, setIsThinking] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [message, setMessage] = useState('');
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
                    text: chunk.content
                }));
                setChatHistory(formattedHistory);
            } catch (error) {
                console.error("Gagal memuat percakapan:", error);
                // Jika gagal (misal: ID tidak ada), arahkan ke sesi baru
                const newChatResponse = await axiosInstance.post('/conversations/', { title: 'Percakapan AI Partner Baru' });
                router.push(`/ai-partner/${newChatResponse.data.id}`);
            } finally {
                setIsLoadingHistory(false);
            }
        };
        fetchHistory();
    }, [conversationId, router]);
    
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);
    
    // Fungsi untuk mengontrol "saklar" ingatan jangka panjang
    const handleToggleMemory = async () => {
        if (!conversationData) return;

        const newMemoryStatus = !conversationData.cross_session_memory_enabled;
        try {
            const response = await axiosInstance.put(`/conversations/${conversationId}`, {
                cross_session_memory_enabled: newMemoryStatus
            });
            setConversationData(response.data); // Perbarui state dengan data dari server
        } catch (error) {
            console.error("Gagal mengubah status memori:", error);
            alert("Gagal mengubah status memori.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!message.trim() || !conversationId) return;

        const userMessage = { type: 'user', text: message };
        setChatHistory(prev => [...prev, userMessage]);
        setIsThinking(true);
        setMessage('');

        const prepareSmartHistory = () => {
            const historyToSend = [];
            let currentWordCount = 0;
            const maxWordCount = 2000; // Batas aman
            for (let i = chatHistory.length - 1; i >= 0; i--) {
                const entry = chatHistory[i];
                const entryWordCount = entry.text.split(' ').length;
                if (currentWordCount + entryWordCount > maxWordCount) break;
                historyToSend.unshift({ role: entry.type, content: entry.text });
                currentWordCount += entryWordCount;
            }
            return historyToSend;
        };

        const historyPayload = prepareSmartHistory();

        try {
            // Simpan pesan pengguna ke database
            await axiosInstance.post(`/conversations/${conversationId}/messages`, {
                content: message,
                role: 'user'
            });

            // Minta balasan dari AI dengan menyertakan semua konteks
            const response = await axiosInstance.post('/ai-partner/chat', { 
                message: message,
                history: historyPayload,
                conversation_id: parseInt(conversationId) // Kirim ID percakapan saat ini
            });
            const aiMessage = { type: 'ai', text: response.data.reply };
            setChatHistory(prev => [...prev, aiMessage]);

            // Simpan balasan AI ke database
            await axiosInstance.post(`/conversations/${conversationId}/messages`, {
                content: aiMessage.text,
                role: 'ai'
            });

        } catch (error) {
            console.error("Error saat chat:", error);
            const detail = error.response?.data?.detail || 'Terjadi kesalahan.';
            const errorMessage = { type: 'ai', text: `Maaf, terjadi kesalahan: ${detail}` };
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
                    modulePath="/ai-partner" 
                />
            </div>
            
            <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                <h1 className="text-3xl font-bold flex-shrink-0">AI Partner Studio</h1>
                <div className="flex-1 flex gap-6 overflow-hidden">
                    <div className="w-1/2 flex flex-col bg-gray-800 rounded-lg">
                        <div className="p-4 border-b border-gray-700 text-sm text-gray-400">Kanvas</div>
                        <textarea className="flex-1 p-4 bg-transparent text-white w-full h-full resize-none focus:outline-none" placeholder="Tulis atau susun ide-ide Anda di sini..."></textarea>
                    </div>
                    
                    <div className="w-1/2 flex flex-col bg-gray-800 rounded-lg">
                        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                            <span className="text-sm text-gray-400">Percakapan</span>
                            <div className="flex items-center gap-2" title="Aktifkan untuk mengizinkan AI mengingat konteks dari percakapan Anda yang lain.">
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
                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                            {isLoadingHistory ? (
                                <p className="text-gray-400 text-center">Memuat percakapan...</p>
                            ) : (
                                chatHistory.map((entry, index) => (
                                    <div key={index} className={`flex ${entry.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`p-3 rounded-lg max-w-md ${entry.type === 'user' ? 'bg-blue-600' : 'bg-gray-700'}`}>
                                            {entry.type === 'user' ? <p className="whitespace-pre-wrap">{entry.text}</p> : <MarkdownRenderer content={entry.text} />}
                                        </div>
                                    </div>
                                ))
                            )}
                            {isThinking && ( <div className="flex justify-start"><div className="p-3 rounded-lg max-w-md bg-gray-700 animate-pulse"><p>AI sedang berpikir...</p></div></div> )}
                            <div ref={chatEndRef} />
                        </div>
                        <div className="p-4 border-t border-gray-700">
                            <form onSubmit={handleSubmit} className="flex">
                                <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ketik pesan Anda..." className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={isThinking} />
                                <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-r-md disabled:bg-gray-500" disabled={isThinking}>Kirim</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}