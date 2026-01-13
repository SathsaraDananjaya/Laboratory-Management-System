import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import logo from '../assets/logo.png';
import { Mail, ArrowLeft, Loader2, KeyRound } from 'lucide-react';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handleReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/reset-password',
            });

            if (error) throw error;
            setMessage("Password reset link sent! Check your email.");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans">
            <Link to="/login" className="absolute top-8 left-8 flex items-center text-gray-400 hover:text-gray-900 transition-colors">
                <ArrowLeft size={18} className="mr-2" />
                Back to Login
            </Link>

            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden p-8 text-center border border-gray-100">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
                    <KeyRound size={32} />
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-2">Forgot Password?</h2>
                <p className="text-gray-500 mb-8 max-w-xs mx-auto text-sm">No worries, we'll send you reset instructions.</p>

                {error && (
                    <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-xs text-left">
                        {error}
                    </div>
                )}

                {message ? (
                    <div className="bg-green-50 text-green-700 px-4 py-4 rounded-xl mb-6 font-medium">
                        {message}
                    </div>
                ) : (
                    <form onSubmit={handleReset} className="space-y-4">
                        <div className="text-left">
                            <label className="block text-xs font-bold text-gray-700 mb-1 ml-1">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm"
                                    placeholder="Enter your email"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-navy-900 hover:bg-navy-800 text-white font-bold rounded-xl transition-all shadow-lg flex justify-center items-center"
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
