// frontend/src/lib/axiosInstance.js
import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://localhost:8000', // <-- Atur baseURL kita di sini
});

// Ini adalah "Interceptor"-nya. Kode ini akan berjalan SEBELUM setiap permintaan dikirim.
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;