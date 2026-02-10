import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, CheckCircle, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../../config/firebase';

const ResetPasswordRequired = () => {
    const { user, logout } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError("New passwords don't match");
            return;
        }
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const currentUser = auth.currentUser;
            if (!currentUser) throw new Error("No authenticated user found");

            // 1. Re-authenticate
            const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
            await reauthenticateWithCredential(currentUser, credential);

            // 2. Update Firebase Password
            await updatePassword(currentUser, newPassword);

            // 3. Update Backend Status (mustChangePassword = false)
            await api.post('/auth/change-password-status', { userId: user.id });

            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (err) {
            console.error(err);
            if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
                setError("Incorrect current password");
            } else {
                setError(err.message || "Failed to update password");
            }
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#1e1e1e] flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-[#2d2d2d] rounded-[2rem] p-10 shadow-2xl border border-white/5 text-center">
                    <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="text-emerald-400" size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-white mb-2">Password Updated!</h2>
                    <p className="text-slate-400 text-xs">Redirecting to dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1e1e1e] flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-[#2d2d2d] rounded-[2rem] p-10 shadow-2xl border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>

                <div className="flex flex-col items-center text-center space-y-6">
                    <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400">
                        <ShieldAlert size={32} />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-xl font-black text-white uppercase">Change Password</h1>
                        <p className="text-slate-400 text-xs font-medium">
                            Please set a new secure password for your account.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="w-full space-y-4 pt-2">
                        {error && (
                            <div className="p-3 bg-red-400/10 border border-red-400/20 rounded-xl text-red-400 text-xs font-bold">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4 text-left">
                            <div className="relative">
                                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Current Password</label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full bg-[#1e1e1e] text-white text-sm rounded-xl py-3 px-4 border border-white/5 focus:border-indigo-500 outline-none"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter current (temp) password"
                                />
                            </div>

                            <div className="relative">
                                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">New Password</label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full bg-[#1e1e1e] text-white text-sm rounded-xl py-3 px-4 border border-white/5 focus:border-indigo-500 outline-none"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Min 6 characters"
                                />
                            </div>

                            <div className="relative">
                                <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Confirm Password</label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full bg-[#1e1e1e] text-white text-sm rounded-xl py-3 px-4 border border-white/5 focus:border-indigo-500 outline-none"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm new password"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={showPassword}
                                    onChange={() => setShowPassword(!showPassword)}
                                    className="rounded bg-[#1e1e1e] border-white/10 text-indigo-500 focus:ring-0 w-3 h-3"
                                />
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Show Passwords</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-500/10 uppercase tracking-widest text-xs mt-4"
                        >
                            {loading ? 'Updating...' : 'Set New Password'}
                        </button>
                    </form>

                    <button
                        type="button"
                        onClick={logout}
                        className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
                    >
                        Cancel & Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordRequired;
