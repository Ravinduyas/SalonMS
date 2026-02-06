import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus, Mail, Lock, User, UserCircle, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'CLIENT' as 'CLIENT' | 'OWNER',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(formData);
            navigate('/login');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center p-4 py-12">
            <div className="max-w-xl w-full animate-in fade-in zoom-in duration-500">
                <div className="bg-white rounded-[2.5rem] lg:rounded-[3rem] shadow-2xl shadow-gray-200 p-8 lg:p-12 border border-gray-100 relative overflow-hidden">
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-50 rounded-full -ml-12 -mb-12 opacity-50" />

                    <div className="relative z-10">
                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-primary-200">
                                <UserPlus className="w-8 h-8" />
                            </div>
                            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">Create Account</h2>
                            <p className="text-gray-500 mt-2 font-medium">Join our exclusive salon community.</p>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-2">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-medium text-gray-900 outline-none"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-medium text-gray-900 outline-none"
                                        placeholder="you@example.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-primary-600 focus:ring-0 transition-all font-medium text-gray-900 outline-none"
                                        placeholder="••••••••"
                                        minLength={8}
                                        required
                                    />
                                </div>
                                <p className="px-2 text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Minimum 8 characters for security</p>
                            </div>

                            <div className="space-y-3 pt-2">
                                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest px-2">
                                    Account Excellence
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: 'CLIENT' })}
                                        className={`group p-4 lg:p-6 rounded-[1.5rem] lg:rounded-[2rem] border-2 text-left transition-all duration-300 relative overflow-hidden ${formData.role === 'CLIENT'
                                            ? 'border-primary-600 bg-primary-50/50'
                                            : 'border-gray-50 bg-gray-50/50 hover:border-primary-100 hover:bg-white'
                                            }`}
                                    >
                                        {formData.role === 'CLIENT' && (
                                            <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-primary-600 animate-in zoom-in duration-300" />
                                        )}
                                        <UserCircle className={`w-8 h-8 mb-3 transition-colors ${formData.role === 'CLIENT' ? 'text-primary-600' : 'text-gray-400'}`} />
                                        <div className="text-base lg:text-lg font-black text-gray-900 leading-tight">Client</div>
                                        <div className="text-[10px] text-gray-500 mt-1 font-bold uppercase tracking-tight">Personal Care</div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: 'OWNER' })}
                                        className={`group p-4 lg:p-6 rounded-[1.5rem] lg:rounded-[2rem] border-2 text-left transition-all duration-300 relative overflow-hidden ${formData.role === 'OWNER'
                                            ? 'border-primary-600 bg-primary-50/50'
                                            : 'border-gray-50 bg-gray-50/50 hover:border-primary-100 hover:bg-white'
                                            }`}
                                    >
                                        {formData.role === 'OWNER' && (
                                            <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-primary-600 animate-in zoom-in duration-300" />
                                        )}
                                        <Sparkles className={`w-8 h-8 mb-3 transition-colors ${formData.role === 'OWNER' ? 'text-primary-600' : 'text-gray-400'}`} />
                                        <div className="text-base lg:text-lg font-black text-gray-900 leading-tight">Owner</div>
                                        <div className="text-[10px] text-gray-500 mt-1 font-bold uppercase tracking-tight">Manage Salon</div>
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full group bg-gray-900 hover:bg-black text-white rounded-[1.5rem] lg:rounded-[2rem] py-4 lg:py-5 font-black text-base lg:text-lg shadow-xl shadow-gray-200 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 mt-6"
                            >
                                {loading ? 'Creating account...' : 'Create Exclusive Account'}
                                {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-gray-500 font-medium">
                                Already a member?{' '}
                                <Link to="/login" className="text-primary-600 font-black hover:text-primary-700 underline underline-offset-4">
                                    Sign In
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
