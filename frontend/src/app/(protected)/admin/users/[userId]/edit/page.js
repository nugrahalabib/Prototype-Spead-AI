'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams(); // Untuk mendapatkan [userId] dari URL
    const userId = params.userId;

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [userData, setUserData] = useState({
        fullName: '',
        email: '',
        loginId: '',
        password: '', // Biarkan kosong, hanya diisi jika ingin diubah
        role: 'member',
        constitution: {
            role_context: '',
            task_action: '',
            format_tone: '',
            constraints: '',
        }
    });

    // Mengambil data pengguna yang akan diedit saat halaman dimuat
    useEffect(() => {
        if (!userId) return; // Jangan lakukan apa-apa jika userId belum ada

        const fetchUserData = async() => {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                router.push('/login');
                return;
            }
            try {
                const response = await axios.get(`http://localhost:8000/users/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                // Isi form dengan data yang ada, pastikan konstitusi tidak null
                const fetchedData = response.data;
                setUserData({
                    fullName: fetchedData.fullName || '',
                    email: fetchedData.email || '',
                    loginId: fetchedData.loginId || '',
                    password: '', // Selalu kosongkan password demi keamanan
                    role: fetchedData.role || 'member',
                    constitution: fetchedData.constitution || {
                        role_context: '',
                        task_action: '',
                        format_tone: '',
                        constraints: ''
                    }
                });
            } catch (error) {
                console.error("Gagal mengambil data pengguna:", error);
                alert("Gagal memuat data pengguna. Mungkin pengguna tidak ditemukan.");
                router.push('/admin/users');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, [userId, router]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({...prev, [name]: value }));
    };

    const handleConstitutionChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({
            ...prev,
            constitution: {...prev.constitution, [name]: value }
        }));
    };

    const handleSubmit = async(e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Siapkan data untuk dikirim, hapus password jika kosong
        const dataToSubmit = {...userData };
        if (!dataToSubmit.password) {
            delete dataToSubmit.password;
        }

        try {
            const token = localStorage.getItem('accessToken');
            await axios.put(`http://localhost:8000/users/${userId}`, dataToSubmit, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(`Data pengguna "${userData.fullName}" berhasil diperbarui!`);
            router.push('/admin/users');
        } catch (error) {
            const detail = error.response ? .data ? .detail || 'Terjadi kesalahan pada server.';
            alert(`Gagal memperbarui pengguna: ${detail}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div className = "flex w-full h-full items-center justify-center text-white" > Memuat data pengguna... < /div>;
    }

    // JSX untuk form di sini sebagian besar sama dengan form "Buat Pengguna Baru"
    // Perbedaannya hanya pada judul dan teks tombol submit
    return ( <
        div className = "text-white" >
        <
        Link href = "/admin/users"
        className = "text-blue-400 hover:underline mb-6 block" > & larr; Kembali ke Manajemen Pengguna < /Link> <
        div className = "bg-gray-800 rounded-lg p-6" >
        <
        h2 className = "text-xl font-bold mb-4" > Edit Pengguna: { userData.fullName } < /h2> <
        form onSubmit = { handleSubmit }
        className = "space-y-6" > { /* Bagian Input Data Dasar (fullName, email, etc.) */ } <
        div className = "grid grid-cols-1 md:grid-cols-2 gap-6" >
        <
        div >
        <
        label htmlFor = "fullName"
        className = "block text-sm font-medium text-gray-300" > Nama Lengkap < /label> <
        input type = "text"
        name = "fullName"
        id = "fullName"
        value = { userData.fullName }
        onChange = { handleInputChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
        required / >
        <
        /div> <
        div >
        <
        label htmlFor = "email"
        className = "block text-sm font-medium text-gray-300" > Email < /label> <
        input type = "email"
        name = "email"
        id = "email"
        value = { userData.email }
        onChange = { handleInputChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
        required / >
        <
        /div> <
        div >
        <
        label htmlFor = "loginId"
        className = "block text-sm font-medium text-gray-300" > ID Login < /label> <
        input type = "text"
        name = "loginId"
        id = "loginId"
        value = { userData.loginId }
        onChange = { handleInputChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
        required / >
        <
        /div> <
        div >
        <
        label htmlFor = "password"
        className = "block text-sm font-medium text-gray-300" > Password Baru(Opsional) < /label> <
        input type = "password"
        name = "password"
        id = "password"
        value = { userData.password }
        onChange = { handleInputChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md"
        placeholder = "Isi hanya untuk mengubah" / >
        <
        /div> <
        div >
        <
        label htmlFor = "role"
        className = "block text-sm font-medium text-gray-300" > Peran < /label> <
        select name = "role"
        id = "role"
        value = { userData.role }
        onChange = { handleInputChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md" >
        <
        option value = "member" > Anggota Tim(Member) < /option> <
        option value = "admin" > Admin < /option> <
        /select> <
        /div> <
        /div>

        { /* Bagian Input Konstitusi AI */ } <
        div className = "border-t border-gray-700 pt-6" >
        <
        h3 className = "text-lg font-semibold" > Konstitusi & Batasan AI < /h3> <
        p className = "text-sm text-gray-400 mb-4" > Atur kepribadian dan batasan AI untuk pengguna ini. < /p> <
        div className = "space-y-4" >
        <
        div >
        <
        label htmlFor = "role_context"
        className = "block text-sm font-medium text-gray-300" > Peran & Konteks < /label> <
        textarea name = "role_context"
        id = "role_context"
        rows = "3"
        value = { userData.constitution.role_context }
        onChange = { handleConstitutionChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y"
        placeholder = "Contoh: Anda adalah Analis Keuangan Junior..." > < /textarea> <
        /div> <
        div >
        <
        label htmlFor = "task_action"
        className = "block text-sm font-medium text-gray-300" > Tugas & Aksi < /label> <
        textarea name = "task_action"
        id = "task_action"
        rows = "3"
        value = { userData.constitution.task_action }
        onChange = { handleConstitutionChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y"
        placeholder = "Contoh: Fokus utama Anda adalah membantu membuat..." > < /textarea> <
        /div> <
        div >
        <
        label htmlFor = "format_tone"
        className = "block text-sm font-medium text-gray-300" > Format & Gaya Bahasa < /label> <
        textarea name = "format_tone"
        id = "format_tone"
        rows = "3"
        value = { userData.constitution.format_tone }
        onChange = { handleConstitutionChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y"
        placeholder = "Contoh: Selalu sajikan data dalam bentuk..." > < /textarea> <
        /div> <
        div >
        <
        label htmlFor = "constraints"
        className = "block text-sm font-medium text-gray-300" > Batasan & Tabu < /label> <
        textarea name = "constraints"
        id = "constraints"
        rows = "3"
        value = { userData.constitution.constraints }
        onChange = { handleConstitutionChange }
        className = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y"
        placeholder = "Contoh: SANGAT PENTING: Anda dilarang..." > < /textarea> <
        /div> <
        /div> <
        /div>

        <
        div className = "text-right" >
        <
        button type = "submit"
        className = "px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-500"
        disabled = { isSubmitting } > { isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan' } <
        /button> <
        /div> <
        /form> <
        /div> <
        /div>
    );
}