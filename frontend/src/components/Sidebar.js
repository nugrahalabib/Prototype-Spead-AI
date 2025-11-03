'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// Daftar link navigasi sekarang hanya berisi tujuan (href)
const navLinks = [
    { name: 'Dasbor', href: '/' },
    { name: 'AI Partner', href: '/ai-partner' },
    { name: 'Asisten Dokumen', href: '/docs-assistant' },
    { name: 'Builder Generator', href: '/builder' }, 
    { name: 'Pusat Pengetahuan', href: '/knowledge-hub' },
    { name: 'Manajemen Template', href: '/templates' },
    { name: 'Manajemen Pengguna', href: '/admin/users', adminOnly: true }, 
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user: currentUser } = useAuth();

    return (
        <aside className="w-64 bg-gray-800 text-white p-4 flex flex-col h-screen">
            <h1 className="text-2xl font-bold mb-8 flex-shrink-0">Grou AI</h1>
            <nav className="flex flex-col space-y-2 flex-grow overflow-y-auto">
                {navLinks.map((link) => {
                    // Sembunyikan link jika ditandai 'adminOnly' dan pengguna bukan admin
                    if (link.adminOnly && currentUser?.role !== 'admin') {
                        return null;
                    }

                    // Tentukan apakah link sedang aktif. 
                    // Logika 'startsWith' bagus untuk menangani path dinamis seperti /ai-partner/123
                    const isActive = pathname.startsWith(link.href);

                    // Semua item sekarang adalah komponen <Link> biasa
                    return (
                        <Link
                            href={link.href}
                            key={link.name}
                            className={`block px-4 py-2 rounded-md transition-colors ${
                                isActive 
                                ? 'bg-blue-600 text-white' 
                                : 'hover:bg-gray-700'
                            }`}
                        >
                            {link.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="mt-auto flex-shrink-0">
                {/* Bagian Profil Pengguna & Logout akan kita kembangkan di sini */}
            </div>
        </aside>
    );
}