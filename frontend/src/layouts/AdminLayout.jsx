import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { LayoutDashboard, Users, FlaskConical, Settings, LogOut, Search, Bell, Menu, X, Calendar, Clock, BarChart } from 'lucide-react';

const AdminLayout = ({ children, title, action }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const navItems = [
        { path: '/dashboard/admin', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/dashboard/admin/users', icon: Users, label: 'User Management' },
        { path: '/dashboard/admin/labs', icon: FlaskConical, label: 'Labs & Equipment' },
        { path: '/dashboard/admin/bookings', icon: Calendar, label: 'Booking Management' },
        { path: '/dashboard/admin/timetable', icon: Clock, label: 'Lecture Timetable' },
        { path: '/dashboard/admin/reports', icon: BarChart, label: 'Reports & Analytics' },
    ];

    const SidebarItem = ({ icon: Icon, label, path }) => {
        const active = location.pathname === path;
        return (
            <button
                onClick={() => navigate(path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${active ? 'bg-navy-800 text-white shadow-lg shadow-navy-900/50' : 'text-gray-400 hover:bg-navy-800 hover:text-white'}`}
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
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold">L</div>
                            <span className="text-lg font-bold">Admin</span>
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
                        <div className="relative hidden sm:block w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                            <input type="text" placeholder="Search..." className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="text-gray-400 hover:text-gray-600 relative">
                            <Bell size={20} />
                            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-8 w-8 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-sm">
                            AD
                        </div>
                    </div>
                </header>

                <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                    {(title || action) && (
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                            <div>
                                {title && <h1 className="text-2xl font-bold text-navy-900">{title}</h1>}
                            </div>
                            {action && <div>{action}</div>}
                        </div>
                    )}
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
