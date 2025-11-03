'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
    } else {
      setIsLoading(false);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    alert('Anda berhasil logout.');
    router.push('/login');
  };

  if (isLoading) {
    return (
        <div className="w-full flex items-center justify-center text-white">
            Memverifikasi sesi...
        </div>
    );
  }

  return (
    <div className="text-center text-white">
      <h1 className="text-4xl font-bold">Selamat Datang di Dasbor Utama!</h1>
      <p className="mt-4 text-lg text-gray-400">
        Ini adalah halaman pribadi Anda yang terproteksi.
      </p>
      <button 
        onClick={handleLogout}
        className="mt-8 py-2 px-6 border border-transparent rounded-md shadow-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-500 transition-colors"
      >
        Logout
      </button>
    </div>
  );
}