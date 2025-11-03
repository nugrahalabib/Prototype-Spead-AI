'use client';
import { createContext, useState, useContext, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const router = useRouter();
    const pathname = usePathname();

    // useEffect untuk mengambil data user (tidak berubah)
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            axios.get('http://localhost:8000/users/me', {
                    headers: { Authorization: `Bearer ${token}` }
                })
                .then(response => {
                    setUser(response.data);
                })
                .catch(() => {
                    localStorage.removeItem('accessToken');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    // --- LOGIKA PENGALIHAN YANG DISEMPURNAKAN ---
    useEffect(() => {
        if (!loading && user) {
            // Kasus 1: Pengguna adalah ADMIN dan belum menyelesaikan onboarding
            if (user.role === 'admin' && !user.onboarding_completed && pathname !== '/onboarding') {
                router.push('/onboarding');
            }
            // Kasus 2: Pengguna adalah MEMBER dan belum melihat layar sambutan
            else if (user.role === 'member' && !user.welcome_screen_viewed && pathname !== '/welcome') {
                router.push('/welcome');
            }
        }
    }, [user, loading, router, pathname]);
    // ---------------------------------------------

    const login = (userData) => {
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        setUser(null);
        router.push('/login');
    };

    return ( <
        AuthContext.Provider value = {
            { user, loading, login, logout } } > { children } <
        /AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};