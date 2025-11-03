'use client';
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
    const [loginId, setLoginId] = useState('');
    const [password, setPassword] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const router = useRouter();
    const { login } = useAuth();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsLoggingIn(true);

        const params = new URLSearchParams();
        params.append('username', loginId);
        params.append('password', password);

        try {
            // 1. Dapatkan token dari backend
            const tokenResponse = await axios.post('http://localhost:8000/users/token', params);
            const accessToken = tokenResponse.data.access_token;
            localStorage.setItem('accessToken', accessToken);

            // 2. Gunakan token untuk mendapatkan data user
            const userResponse = await axios.get('http://localhost:8000/users/me', {
                headers: { Authorization: `Bearer ${accessToken}` }
            });

            // 3. Simpan data user ke 'ingatan global' (context)
            login(userResponse.data);

            // --- PERBAIKAN UTAMA ADA DI SINI ---
            // Mengganti router.push dengan window.location.href
            // untuk memaksa muat ulang penuh dan memastikan AuthContext
            // membaca token baru dari localStorage.
            window.location.href = '/';

        } catch (error) {
            console.error('Terjadi error saat login:', error.response?.data?.detail);
            alert(`Login gagal: ${error.response?.data?.detail || 'Terjadi kesalahan pada server'}`);
        } finally {
            setIsLoggingIn(false);
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg">

                <div className="text-center">
                    <h1 className="text-3xl font-bold text-blue-400">
                        Selamat Datang Kembali
                    </h1>
                    <p className="mt-2 text-gray-400">
                        Masuk ke workspace Anda untuk melanjutkan.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="loginId" className="block text-sm font-medium text-gray-300">ID Login (Username)</label>
                        <input
                            type="text"
                            id="loginId"
                            placeholder="Masukkan ID Login Anda"
                            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={loginId}
                            onChange={(e) => setLoginId(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 border border-transparent rounded-md shadow-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 transition-colors disabled:bg-gray-500"
                        disabled={isLoggingIn}
                    >
                        {isLoggingIn ? 'Sedang Masuk...' : 'Masuk'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-400">
                    Belum punya akun?{' '}
                    <Link href="/register" className="font-medium text-blue-400 hover:text-blue-300">
                        Daftar di sini
                    </Link>
                </p>
            </div>
        </main>
    );
}