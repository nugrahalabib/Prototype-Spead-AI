'use client';
import { useState } from 'react';
import axios from 'axios';

export default function UploadModal({ onClose, onUploadSuccess }) {
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) {
            alert('Silakan pilih file terlebih dahulu.');
            return;
        }
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        const token = localStorage.getItem('accessToken');

        try {
            const response = await axios.post('http://localhost:8000/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`,
                },
            });
            alert('File berhasil diunggah!');
            onUploadSuccess(response.data); // Kirim data file baru ke halaman utama
            onClose(); // Tutup modal
        } catch (error) {
            console.error('Gagal mengunggah file:', error);
            alert('Gagal mengunggah file.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4">Tambah Dokumen Baru</h2>
                <div className="mb-4">
                    <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300 mb-2">Pilih File</label>
                    <input id="file-upload" type="file" onChange={handleFileChange} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"/>
                </div>
                <div className="flex justify-end space-x-4">
                    <button onClick={onClose} disabled={isUploading} className="py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700">
                        Batal
                    </button>
                    <button onClick={handleUpload} disabled={isUploading} className="py-2 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-bold">
                        {isUploading ? 'Mengunggah...' : 'Upload'}
                    </button>
                </div>
            </div>
        </div>
    );
}