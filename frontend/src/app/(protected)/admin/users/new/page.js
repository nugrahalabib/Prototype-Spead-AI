'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import Link from 'next/link';

export default function NewUserPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // --- PERUBAHAN 1: Sederhanakan state, hapus companyName ---
    const [newUser, setNewUser] = useState({
        fullName: '',
        email: '',
        loginId: '',
        password: '',
        role: 'member',
        constitution: {
            role_context: '',
            task_action: '',
            format_tone: '',
            constraints: '',
        }
    });

    // useEffect untuk proteksi halaman (jika diperlukan)
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            router.push('/login');
        }
    }, [router]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewUser(prev => ({...prev, [name]: value }));
    };

    const handleConstitutionChange = (e) => {
        const { name, value } = e.target;
        setNewUser(prev => ({
            ...prev,
            constitution: {...prev.constitution, [name]: value }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // --- PERUBAHAN 2: Ganti endpoint ke pintu API khusus Admin ---
            await axiosInstance.post('/users/', newUser);
            
            alert(`Pengguna baru "${newUser.fullName}" berhasil dibuat!`);
            
            // Gunakan muat ulang penuh untuk memastikan data segar
            window.location.href = '/admin/users';

        } catch (error) {
            const detail = error.response?.data?.detail || 'Terjadi kesalahan pada server.';
            alert(`Gagal membuat pengguna: ${detail}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="text-white p-6">
            <Link href="/admin/users" className="text-blue-400 hover:underline mb-6 block">&larr; Kembali ke Manajemen Pengguna</Link>
            <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Buat Pengguna Baru</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-300">Nama Lengkap</label>
                            <input type="text" name="fullName" id="fullName" value={newUser.fullName} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
                            <input type="email" name="email" id="email" value={newUser.email} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        <div>
                            <label htmlFor="loginId" className="block text-sm font-medium text-gray-300">ID Login</label>
                            <input type="text" name="loginId" id="loginId" value={newUser.loginId} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password Awal</label>
                            <input type="password" name="password" id="password" value={newUser.password} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md" required />
                        </div>
                        <div>
                            <label htmlFor="role" className="block text-sm font-medium text-gray-300">Peran</label>
                            <select name="role" id="role" value={newUser.role} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md">
                                <option value="member">Anggota Tim (Member)</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>
                    <div className="border-t border-gray-700 pt-6">
                        <h3 className="text-lg font-semibold">Konstitusi & Batasan AI</h3>
                        <p className="text-sm text-gray-400 mb-4">Atur kepribadian dan batasan AI untuk pengguna ini.</p>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="role_context" className="block text-sm font-medium text-gray-300">Peran & Konteks</label>
                                <textarea name="role_context" id="role_context" rows="3" value={newUser.constitution.role_context} onChange={handleConstitutionChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y" placeholder="Contoh: Anda adalah Analis Keuangan Junior di tim Finance..."></textarea>
                            </div>
                            <div>
                                <label htmlFor="task_action" className="block text-sm font-medium text-gray-300">Tugas & Aksi</label>
                                <textarea name="task_action" id="task_action" rows="3" value={newUser.constitution.task_action} onChange={handleConstitutionChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y" placeholder="Contoh: Fokus utama Anda adalah membantu membuat draf laporan keuangan..."></textarea>
                            </div>
                            <div>
                                <label htmlFor="format_tone" className="block text-sm font-medium text-gray-300">Format & Gaya Bahasa</label>
                                <textarea name="format_tone" id="format_tone" rows="3" value={newUser.constitution.format_tone} onChange={handleConstitutionChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y" placeholder="Contoh: Selalu sajikan data dalam bentuk tabel markdown..."></textarea>
                            </div>
                            <div>
                                <label htmlFor="constraints" className="block text-sm font-medium text-gray-300">Batasan & Tabu</label>
                                <textarea name="constraints" id="constraints" rows="3" value={newUser.constitution.constraints} onChange={handleConstitutionChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md resize-y" placeholder="Contoh: SANGAT PENTING: Anda dilarang keras memberikan data gaji karyawan..."></textarea>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md disabled:bg-gray-500" disabled={isSubmitting}>
                            {isSubmitting ? 'Membuat...' : 'Buat Pengguna'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}