import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Home, Calendar, Clock, LogOut, Menu, X, Plus, BookOpen } from 'lucide-react';

const LecturerLayout = ({ children, title, lecturerName }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const navItems = [
        { path: '/dashboard/lecturer', icon: Home, label: 'Overview' },
        { path: '/dashboard/lecturer/timetable', icon: Calendar, label: 'Timetable' },
        { path: '/dashboard/lecturer/booking', icon: Plus, label: 'Book Lab' },
    ];

    const SidebarItem = ({ icon: Icon, label, path }) => {
        const active = location.pathname === path;
        return (
            <button
                onClick={() => navigate(path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${active ? 'bg-navy-700 text-white shadow-lg' : 'text-blue-100 hover:bg-navy-800 hover:text-white'}`}
            >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
            </button>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 w-64 bg-navy-900 text-white transform transition-transform duration-300 ease-in-out z-30 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="h-full flex flex-col">
                    <div className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white">L</div>
                            <span className="text-lg font-bold">Lecturer</span>
                        </div>
                        <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-400">
                            <X size={20} />
                        </button>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 mt-4">
                        {navItems.map((item) => (
                            <SidebarItem key={item.path} {...item} />
                        ))}
                    </nav>

                    <div className="p-4 border-t border-navy-800">
                        <button onClick={handleLogout} className="flex items-center space-x-3 text-gray-400 hover:text-white w-full px-4 py-3 rounded-lg hover:bg-navy-800 transition-all">
                            <LogOut size={20} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 min-w-0 flex flex-col">
                <header className="bg-white h-16 border-b border-gray-100 flex items-center justify-between px-4 sticky top-0 z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-500">
                            <Menu size={24} />
                        </button>
                        <h1 className="text-lg font-bold text-gray-800 hidden sm:block">
                            {title || (lecturerName ? `Welcome, ${lecturerName}` : 'Lecturer Dashboard')}
                        </h1>
                    </div>
                </header>

                <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default LecturerLayout;
