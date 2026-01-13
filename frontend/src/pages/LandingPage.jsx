import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { Shield, BookOpen, GraduationCap, Menu, X, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const RoleCard = ({ role, label, icon: Icon, description }) => (
        <button
            onClick={() => navigate(`/login?role=${role}`)}
            className="group bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col items-start text-left w-full h-full"
        >
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Icon size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{label}</h3>
            <p className="text-gray-500 mb-6 leading-relaxed">{description}</p>
            <div className="mt-auto flex items-center font-semibold text-blue-600 group-hover:text-blue-700">
                <span>Access Portal</span>
                <ArrowRight size={18} className="ml-2 transform group-hover:translate-x-1 transition-transform" />
            </div>
        </button>
    );

    return (
        <div className="min-h-screen bg-white font-sans text-gray-900">
            {/* Navbar */}
            <nav className="fixed w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src={logo} alt="Logo" className="w-10 h-10 object-contain" />
                        <span className="text-xl font-bold text-gray-900 tracking-tight">LEBS</span>
                    </div>

                    <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-600">
                        <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
                        <a href="#contact" className="hover:text-blue-600 transition-colors">Contact</a>
                        <button className="bg-navy-900 text-white px-5 py-2.5 rounded-full hover:bg-navy-800 transition-all font-semibold shadow-lg shadow-navy-900/20">
                            Get Started
                        </button>
                    </div>

                    <button className="md:hidden text-gray-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 top-20 bg-white z-40 p-6 md:hidden">
                    <div className="flex flex-col space-y-4 text-lg font-medium text-gray-900">
                        <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
                        <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
                    </div>
                </div>
            )}

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8">
                        <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                        New Version 2.0 Now Live
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-navy-900 mb-8 leading-tight">
                        Laboratory Management <br />
                        <span className="text-blue-600">Reimagined.</span>
                    </h1>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed">
                        The all-in-one platform for university laboratories. Schedule equipment, manage lectures, and track inventory with ease.
                    </p>
                </div>
            </section>

            {/* Roles Section */}
            <section className="py-20 bg-gray-50 px-6" id="features">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <RoleCard
                            role="admin"
                            label="Administrators"
                            icon={Shield}
                            description="Manage users, configure lab resources, and oversee system operations with comprehensive tools."
                        />
                        <RoleCard
                            role="lecturer"
                            label="Lecturers"
                            icon={BookOpen}
                            description="Schedule classes, approve equipment requests, and manage course materials efficiently."
                        />
                        <RoleCard
                            role="student"
                            label="Students"
                            icon={GraduationCap}
                            description="Book lab sessions, access course resources, and view your academic schedule."
                        />
                    </div>
                </div>
            </section>

            <footer className="bg-white border-t border-gray-100 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center opacity-70">
                    <div className="flex items-center gap-2 mb-4 md:mb-0">
                        <img src={logo} alt="Logo" className="w-8 h-8 opacity-50 grayscale" />
                        <span className="font-bold text-gray-900">LEBS</span>
                    </div>
                    <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} Lab Equipment Booking System.</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
