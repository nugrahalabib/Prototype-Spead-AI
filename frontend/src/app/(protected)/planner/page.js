'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function PlannerPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState('');

    // Fungsi untuk mengambil semua tugas dari backend
    const fetchTasks = async(token) => {
        try {
            const response = await axios.get('http://localhost:8000/tasks/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTasks(response.data);
        } catch (error) {
            console.error("Gagal mengambil tugas:", error);
            alert("Gagal memuat tugas. Sesi Anda mungkin sudah habis.");
            router.push('/login');
        } finally {
            setIsLoading(false);
        }
    };

    // Efek untuk proteksi halaman dan memuat data awal
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            router.push('/login');
        } else {
            fetchTasks(token);
        }
    }, [router]);

    // Fungsi untuk menambah tugas baru
    const handleAddTask = async(e) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.post(
                'http://localhost:8000/tasks/', { text: newTask }, { headers: { Authorization: `Bearer ${token}` } }
            );
            setTasks(prevTasks => [...prevTasks, response.data]); // Tambahkan tugas baru ke daftar
            setNewTask(''); // Kosongkan input
        } catch (error) {
            console.error("Gagal menambah tugas:", error);
            alert("Gagal menambah tugas baru.");
        }
    };

    // Fungsi untuk mengubah status selesai/belum selesai
    const toggleTask = async(taskId, currentStatus) => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.patch(
                `http://localhost:8000/tasks/${taskId}`, { completed: !currentStatus }, { headers: { Authorization: `Bearer ${token}` } }
            );
            // Perbarui daftar tugas dengan data yang sudah diubah
            setTasks(tasks.map(task =>
                task.id === taskId ? response.data : task
            ));
        } catch (error) {
            console.error("Gagal memperbarui tugas:", error);
            alert("Gagal memperbarui status tugas.");
        }
    };

    if (isLoading) {
        return <div className = "flex w-full h-full items-center justify-center text-white" > Memuat perencana... < /div>;
    }

    return ( <
        div className = "flex flex-col h-full text-white" >
        <
        h1 className = "text-3xl font-bold mb-6" > Perencana Produktivitas < /h1>

        { /* Form untuk menambah tugas baru */ } <
        form onSubmit = { handleAddTask }
        className = "flex mb-6" >
        <
        input type = "text"
        value = { newTask }
        onChange = {
            (e) => setNewTask(e.target.value)
        }
        placeholder = "Tambahkan tugas baru..."
        className = "flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-l-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" /
        >
        <
        button type = "submit"
        className = "px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-r-md" >
        Tambah <
        /button> < /
        form >

        { /* Daftar Tugas */ } <
        div className = "flex-1 overflow-y-auto bg-gray-800 rounded-lg p-4 space-y-3" > {
            tasks.length > 0 ? (
                tasks.map(task => ( <
                    div key = { task.id }
                    onClick = {
                        () => toggleTask(task.id, task.completed)
                    }
                    className = "flex items-center p-3 bg-gray-700 rounded-md cursor-pointer hover:bg-gray-600 transition-colors" >
                    <
                    div className = { `w-5 h-5 rounded-full border-2 flex-shrink-0 ${task.completed ? 'bg-green-500 border-green-500' : 'border-gray-400'}` } > < /div> <
                    span className = { `ml-4 ${task.completed ? 'line-through text-gray-500' : ''}` } > { task.text } <
                    /span> < /
                    div >
                ))
            ) : ( <
                p className = "text-center text-gray-500" > Belum ada tugas.Mulai tambahkan satu! < /p>
            )
        } <
        /div> < /
        div >
    );
}