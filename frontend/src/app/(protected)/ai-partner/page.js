'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';

export default function AIPartnerLauncherPage() {
    const router = useRouter();

    useEffect(() => {
        const navigateToConversation = async () => {
            try {
                // 1. Cari percakapan terakhir untuk modul 'ai_partner'
                const latestResponse = await axiosInstance.get('/conversations/latest', {
                    params: { module_type: 'ai_partner' }
                });

                if (latestResponse.data) {
                    // 2a. Jika ada, arahkan ke sana
                    router.push(`/ai-partner/${latestResponse.data.id}`);
                } else {
                    // 2b. Jika tidak ada, buat yang baru lalu arahkan ke sana
                    const newChatResponse = await axiosInstance.post('/conversations/', {
                        title: 'Percakapan AI Partner Pertama',
                        module_type: 'ai_partner'
                    });
                    router.push(`/ai-partner/${newChatResponse.data.id}`);
                }
            } catch (error) {
                console.error("Gagal menavigasi ke modul AI Partner:", error);
                alert("Gagal membuka modul AI Partner.");
                router.push('/');
            }
        };

        navigateToConversation();
    }, [router]);

    return (
        <div className="flex h-full w-full items-center justify-center text-white">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-blue-500 mx-auto mb-4"></div>
                <p>Membuka AI Partner...</p>
            </div>
        </div>
    );
}