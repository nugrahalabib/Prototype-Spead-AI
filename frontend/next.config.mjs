/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // <-- BARIS INI DITAMBAHKAN UNTUK MEMPERBAIKI ERROR
  webpack: (config) => {
    config.watchOptions = {
      poll: 1000, // Mengecek perubahan setiap 1000 milidetik (1 detik)
      aggregateTimeout: 300, // Menunggu 300 milidetik setelah perubahan terdeteksi
    };
    return config;
  },
};

export default nextConfig;