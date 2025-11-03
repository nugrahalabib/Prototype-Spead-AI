'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function ManageUsersPage() {
    const router = useRouter();
    // Ambil juga 'loading' dari AuthContext untuk mengetahui kapan data user siap
    const { user: currentUser, loading: authLoading } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        // Tunggu hingga proses otentikasi dari AuthContext selesai
        if (!authLoading) {
            // Jika setelah loading selesai, ternyata tidak ada user (misal token kadaluwarsa)
            if (!currentUser) {
                router.push('/login');
                return;
            }

            // --- 1. LAPIS KEAMANAN: PERIKSA PERAN PENGGUNA ---
            // Jika pengguna bukan admin, "usir" mereka kembali ke dasbor
            if (currentUser.role !== 'admin') {
                alert("Anda tidak memiliki izin untuk mengakses halaman ini.");
                router.push('/');
                return; // Hentikan eksekusi lebih lanjut
            }
            
            // Jika lolos pemeriksaan, baru ambil data
            const fetchUsers = async () => {
                try {
                    const response = await axiosInstance.get('/users/');
                    setUsers(response.data);
                } catch (error) {
                    console.error("Gagal mengambil daftar pengguna:", error);
                    alert("Gagal memuat data pengguna.");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchUsers();
        }
    }, [currentUser, authLoading, router]);

    const handleDelete = async (userId, userName) => {
        if (window.confirm(`Anda yakin ingin menghapus pengguna "${userName}"? Tindakan ini tidak dapat diurungkan.`)) {
            try {
                await axiosInstance.delete(`/users/${userId}`);
                setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
                alert(`Pengguna "${userName}" berhasil dihapus.`);
            } catch (error) {
                const detail = error.response?.data?.detail || 'Terjadi kesalahan pada server.';
                console.error("Gagal menghapus pengguna:", error);
                alert(`Gagal menghapus pengguna: ${detail}`);
            }
        }
    };

    // Tampilkan pesan loading umum selagi AuthContext bekerja
    if (authLoading || isLoading) {
        return <div className="flex w-full h-full items-center justify-center text-white">Memuat dan memverifikasi...</div>;
    }

    // Tampilkan halaman hanya jika pengguna adalah admin
    return (
        currentUser?.role === 'admin' && (
            <div className="text-white p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Manajemen Pengguna</h1>
                    <Link href="/admin/users/new" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">
                        + Buat Pengguna Baru
                    </Link>
                </div>

                {/* --- 2. KOTAK DEBUG SUDAH DIHAPUS --- */}

                <div className="bg-gray-800 rounded-lg">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700">
                            <tr>
                                <th className="p-4">Nama Lengkap</th>
                                <th className="p-4">ID Login</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Peran</th>
                                <th className="p-4">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                    <td className="p-4">{user.fullName}</td>
                                    <td className="p-4">{user.loginId}</td>
                                    <td className="p-4">{user.email}</td>
                                    <td className="p-4 capitalize">{user.role}</td>
                                    <td className="p-4 flex items-center">
                                        <Link href={`/admin/users/${user.id}/edit`} className="text-blue-400 hover:underline">
                                            Edit
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(user.id, user.fullName)}
                                            className="ml-4 text-red-400 hover:underline disabled:text-gray-500 disabled:no-underline disabled:cursor-not-allowed"
                                            disabled={currentUser?.id === user.id}
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )
    );
}