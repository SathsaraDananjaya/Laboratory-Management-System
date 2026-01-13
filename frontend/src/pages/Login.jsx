import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';

import { supabase } from '../lib/supabaseClient';
import logo from '../assets/logo.png';
import { ArrowLeft, Loader2 } from 'lucide-react';

const Login = () => {
    const [searchParams] = useSearchParams();
    const role = searchParams.get('role') || 'student';
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            navigate(`/dashboard/${role}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-6 relative font-sans">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
            </div>

            <button
                onClick={() => navigate('/')}
                className="absolute top-8 left-8 flex items-center text-gray-400 hover:text-gray-900 transition-colors z-10 font-medium text-sm group"
            >
                <div className="bg-white p-2 rounded-full shadow-sm border border-gray-100 mr-2 group-hover:scale-110 transition-transform">
                    <ArrowLeft size={16} />
                </div>
                Back to Home
            </button>

            <div className="w-full max-w-sm relative z-10">
                <div className="bg-white rounded-[2rem] shadow-2xl shadow-blue-900/10 p-10 border border-white/50 backdrop-blur-xl transition-all duration-300 hover:shadow-3xl hover:shadow-blue-900/15 hover:-translate-y-1">

                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-tr from-blue-50 to-white rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-inner border border-blue-50">
                            <img src={logo} alt="LEBS" className="w-8 h-8 object-contain" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2 capitalize tracking-tight">{role} Login</h1>
                        <p className="text-gray-500 text-sm">Please enter your credentials</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm border border-red-100 animate-pulse">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="group">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-5 py-3.5 bg-gray-50 border border-transparent rounded-xl text-gray-900 text-sm focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all duration-200 placeholder-gray-400"
                                placeholder="Email address"
                            />
                        </div>

                        <div className="group">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-3.5 bg-gray-50 border border-transparent rounded-xl text-gray-900 text-sm focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all duration-200 placeholder-gray-400"
                                placeholder="Password"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-navy-900 to-blue-900 hover:from-navy-800 hover:to-blue-800 text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-blue-900/30 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link to="/forgot-password" className="text-xs text-gray-400 hover:text-blue-600 transition-colors">
                            Forgot your password?
                        </Link>
                    </div>
                </div>

                <p className="text-center text-xs text-gray-400 mt-8">
                    &copy; LEBS. Secure Access Verification.
                </p>
            </div>
        </div>
    );
};

export default Login;
