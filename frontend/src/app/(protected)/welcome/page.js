'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function WelcomePage() {
    const { user, login } = useAuth();
    const router = useRouter();
    const [workspaceName, setWorkspaceName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Efek untuk mengambil nama workspace saat data user tersedia
    useEffect(() => {
        const fetchWorkspaceName = async() => {
            if (user && user.workspace_id) {
                // (CATATAN: Endpoint ini belum kita buat, tapi kita siapkan untuk masa depan)
                // Untuk sekarang, kita akan gunakan nama perusahaan dari data user pertama jika ada
                // atau fallback ke nama generik.
                setWorkspaceName("Perusahaan Anda"); // Placeholder
            }
        };
        fetchWorkspaceName();
    }, [user]);

    const handleConfirm = async() => {
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.post('http://localhost:8000/users/viewed-welcome', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Perbarui state user di AuthContext dengan data terbaru dari server
            login(response.data);

            // Arahkan ke dasbor utama
            router.push('/');
        } catch (error) {
            console.error("Gagal menandai layar sambutan telah dilihat:", error);
            alert("Terjadi kesalahan. Silakan coba lagi.");
            setIsSubmitting(false);
        }
    };

    return ( <
        div className = "min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 text-white" >
        <
        div className = "w-full max-w-2xl bg-gray-800 rounded-lg shadow-xl p-8 text-center animate-fade-in" >

        <
        h1 className = "text-4xl font-bold text-blue-400 mb-4" >
        Selamat datang di Workspace "{workspaceName}"!
        <
        /h1>

        <
        p className = "text-lg text-gray-300 mb-6" > Peran Anda di dalam tim ini adalah sebagai: < /p> <
        div className = "bg-gray-700 rounded-lg p-4 mb-8 text-left italic" >
        <
        p className = "text-gray-200" > { user ? .constitution ? .role_context || "Anggota Tim." } <
        /p> <
        /div>

        <
        div className = "text-left space-y-4 mb-10" >
        <
        h2 className = "text-xl font-semibold text-white mb-3" > Gunakan Grou AI untuk Memberdayakan Pekerjaan Anda: < /h2> <
        div className = "flex items-start" >
        <
        span className = "text-green-400 mr-3 text-2xl" > ✅ < /span> <
        p > < strong className = "font-semibold text-white" > Fokus pada Pekerjaan Penting, Bukan Administratif. < /strong><br / > Otomatisasi tugas repetitif seperti membuat laporan dan draf dokumen, agar Anda bisa fokus pada strategi. < /p> <
        /div> <
        div className = "flex items-start" >
        <
        span className = "text-green-400 mr-3 text-2xl" > ✅ < /span> <
        p > < strong className = "font-semibold text-white" > Temukan Informasi Apapun Seketika. < /strong><br / > Ucapkan selamat tinggal pada pencarian file yang tak berujung.Cukup tanyakan, dan AI akan menemukan jawabannya dari basis pengetahuan perusahaan. < /p> <
        /div> <
        div className = "flex items-start" >
        <
        span className = "text-green-400 mr-3 text-2xl" > ✅ < /span> <
        p > < strong className = "font-semibold text-white" > Dapatkan Rekan Kerja Cerdas 24 / 7. < /strong><br / > Gunakan AI Partner untuk brainstorming, memecahkan masalah, dan mendapatkan perspektif baru yang didukung oleh konteks internal perusahaan. < /p> <
        /div> <
        /div>

        <
        button onClick = { handleConfirm }
        disabled = { isSubmitting }
        className = "w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-all disabled:bg-gray-600" >
        { isSubmitting ? 'Memuat...' : 'Mengerti & Masuk ke Dasbor' } <
        /button>

        <
        /div> <
        /div>
    );
}