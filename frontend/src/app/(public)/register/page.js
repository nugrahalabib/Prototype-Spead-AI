'use client';
import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation'; // <-- Kita butuh ini untuk pindah halaman

export default function RegistrationPage() {
  const router = useRouter(); // <-- Inisialisasi 'kurir'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    companyName: '',
    loginId: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert("Password dan Konfirmasi Password tidak cocok!");
      return;
    }
    
    try {
      const response = await axios.post('http://localhost:8000/users/register', {
        fullName: formData.fullName,
        email: formData.email,
        companyName: formData.companyName,
        loginId: formData.loginId,
        password: formData.password,
      });
      
      alert(`Registrasi berhasil! Silakan login dengan ID: ${response.data.loginId}`);
      router.push('/login'); // Arahkan ke halaman login setelah berhasil daftar

    } catch (error) {
      console.error('Terjadi error saat registrasi:', error.response?.data?.detail);
      alert(`Registrasi gagal: ${error.response?.data?.detail}`);
    }
  };

  // ... (sisa kode JSX untuk formulir tetap sama persis)
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg">
        
        <div className="text-center">
          <h1 className="text-3xl font-bold text-blue-400">
            Buat Workspace Anda
          </h1>
          <p className="mt-2 text-gray-400">
            Hanya butuh beberapa detik untuk memulai.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-300">Nama Lengkap</label>
            <input 
              type="text" 
              id="fullName"
              placeholder="Contoh: Sarah Wijaya"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
            <input 
              type="email" 
              id="email"
              placeholder="sarah@perusahaan.com"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-300">Nama Perusahaan</label>
            <input 
              type="text" 
              id="companyName"
              placeholder="Contoh: Konsultan Maju Jaya"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.companyName}
              onChange={handleChange}
              required
            />
          </div>
          
          <div>
            <label htmlFor="loginId" className="block text-sm font-medium text-gray-300">ID Login (Username)</label>
            <input 
              type="text" 
              id="loginId"
              placeholder="Contoh: sarahw"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.loginId}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
            <input 
              type="password" 
              id="password"
              placeholder="••••••••"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">Konfirmasi Password</label>
            <input 
              type="password" 
              id="confirmPassword"
              placeholder="••••••••"
              className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full py-3 px-4 border border-transparent rounded-md shadow-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 transition-colors"
          >
            Daftar dan Mulai Onboarding
          </button>
        </form>
        
        <p className="text-center text-sm text-gray-400">
          Sudah punya akun?{' '}
          <a href="/login" className="font-medium text-blue-400 hover:text-blue-300">
            Masuk di sini
          </a>
        </p>
      </div>
    </main>
  );
}