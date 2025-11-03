'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import { HiPlus, HiOutlineChatAlt2, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

export default function ConversationHistorySidebar({ currentConversationId, modulePath }) {
    const router = useRouter();
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreatingChat, setIsCreatingChat] = useState(false); // Tambahkan state loading

    useEffect(() => {
        if (!modulePath) return;

        const fetchConversations = async () => {
            setIsLoading(true);
            const moduleType = modulePath.replace('/', '').replace('-', '_');
            
            try {
                const response = await axiosInstance.get('/conversations/', {
                    params: { module_type: moduleType }
                });
                setConversations(response.data);
            } catch (error) {
                console.error(`Gagal mengambil riwayat percakapan untuk ${moduleType}:`, error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchConversations();
    }, [modulePath]);

    const handleNewChat = async () => {
        if (isCreatingChat) return;
        setIsCreatingChat(true);

        try {
            // --- PERBAIKAN UTAMA ADA DI SINI ---
            const moduleType = modulePath.replace('/', '').replace('-', '_');
            const response = await axiosInstance.post('/conversations/', {
                title: `Percakapan Baru`,
                module_type: moduleType // <-- Kirim format yang benar
            });
            // ---------------------------------
            const newConversationId = response.data.id;
            router.push(`${modulePath}/${newConversationId}`);
        } catch (error) {
            console.error(`Gagal memulai percakapan baru:`, error);
            alert("Gagal memulai percakapan baru.");
        } finally {
            setIsCreatingChat(false);
        }
    };

    const handleRename = async (id, currentTitle) => {
        const newTitle = prompt("Masukkan judul baru:", currentTitle);
        if (newTitle && newTitle.trim() !== "" && newTitle !== currentTitle) {
            try {
                await axiosInstance.put(`/conversations/${id}`, { title: newTitle });
                setConversations(prev => 
                    prev.map(c => (c.id === id ? { ...c, title: newTitle } : c))
                );
            } catch (error) {
                alert("Gagal mengubah nama percakapan.");
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Anda yakin ingin menghapus percakapan ini?")) {
            try {
                await axiosInstance.delete(`/conversations/${id}`);
                const updatedConversations = conversations.filter(c => c.id !== id);
                setConversations(updatedConversations);

                if (id === parseInt(currentConversationId)) {
                    if (updatedConversations.length > 0) {
                        router.push(`${modulePath}/${updatedConversations[0].id}`);
                    } else {
                        handleNewChat();
                    }
                }
            } catch (error) {
                alert("Gagal menghapus percakapan.");
            }
        }
    };

    return (
        <aside className="bg-gray-800 w-72 flex flex-col h-full rounded-lg">
            <div className="p-4 border-b border-gray-700">
                <button 
                    onClick={handleNewChat}
                    disabled={isCreatingChat}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50"
                >
                    {isCreatingChat ? 'Membuat...' : <><HiPlus /> Percakapan Baru</>}
                </button>
            </div>
            <div className="flex-1 p-2 overflow-y-auto">
                {isLoading ? (
                    <p className="text-gray-400 text-sm p-2">Memuat riwayat...</p>
                ) : (
                    <ul className="space-y-1">
                        {conversations.map(convo => {
                            const isActive = convo.id === parseInt(currentConversationId);
                            return (
                                <li 
                                    key={convo.id} 
                                    className={`group flex items-center justify-between p-2 rounded-md transition-colors ${isActive ? 'bg-blue-600/30' : 'hover:bg-gray-700'}`}
                                >
                                    <button 
                                        onClick={() => router.push(`${modulePath}/${convo.id}`)}
                                        className="flex items-center gap-3 text-sm text-left flex-1 truncate"
                                    >
                                        <HiOutlineChatAlt2 />
                                        <span className={`truncate ${isActive ? 'text-white font-semibold' : 'text-gray-300'}`}>
                                            {convo.title}
                                        </span>
                                    </button>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleRename(convo.id, convo.title)} className="text-gray-400 hover:text-white"><HiOutlinePencil /></button>
                                        <button onClick={() => handleDelete(convo.id)} className="text-gray-400 hover:text-white"><HiOutlineTrash /></button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </aside>
    );
}