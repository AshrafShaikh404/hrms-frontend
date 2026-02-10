import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { auth } from '../../config/firebase';
import { verifyPasswordResetCode, confirmPasswordReset } from 'firebase/auth';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const oobCode = searchParams.get('oobCode');
    const verified = useRef(false);

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    // ... rest of state ...
    const [showPassword, setShowPassword] = useState(false);
    const [verifying, setVerifying] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [email, setEmail] = useState('');

    useEffect(() => {
        if (!oobCode || verified.current) {
            if (!oobCode) {
                setError('Missing reset code. Please request a new link.');
                setVerifying(false);
            }
            return;
        }

        verified.current = true;
        console.log('[FIREBASE] Verifying oobCode:', oobCode);

        // Verify the reset code and get the user's email
        verifyPasswordResetCode(auth, oobCode)
            .then((email) => {
                console.log('[FIREBASE] Reset code verified for:', email);
                setEmail(email);
                setVerifying(false);
            })
            .catch((err) => {
                console.error('[FIREBASE] Reset Code Error:', err);
                const code = err.code || 'unknown';
                setError(`The reset link is invalid or has expired (Reason: ${code}).`);
                setVerifying(false);
            });
    }, [oobCode]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setError('');
        setLoading(true);
        try {
            await confirmPasswordReset(auth, oobCode, password);
            setSuccess(true);
        } catch (err) {
            console.error(err);
            setError('Failed to reset password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (verifying) {
        return (
            <div className="min-h-screen bg-[#1e1e1e] flex items-center justify-center p-6">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Verifying Link...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1e1e1e] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Mesh Background */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full"></div>

            <div className="max-w-md w-full bg-[#2d2d2d] rounded-[2rem] p-10 shadow-2xl border border-white/5 relative z-10">
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>

                <div className="flex flex-col items-center text-center space-y-6">
                    <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 transform rotate-3">
                        <Lock className="text-white" size={32} />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl font-black text-white uppercase tracking-tight">Set New Password</h1>
                        {!success && email && (
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                                Email: <span className="text-indigo-400">{email}</span>
                            </p>
                        )}
                    </div>

                    {success ? (
                        <div className="w-full space-y-6 pt-4 animate-in fade-in zoom-in duration-300">
                            <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] flex flex-col items-center gap-4">
                                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center">
                                    <CheckCircle className="text-emerald-400" size={32} />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-lg font-bold text-white mb-1">Passcode Updated!</h3>
                                    <p className="text-emerald-500/60 text-xs font-medium">Your account security has been restored.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => navigate('/login')}
                                className="w-full bg-white text-black font-black py-4 rounded-2xl transition-all hover:bg-slate-200 uppercase tracking-widest text-xs shadow-xl"
                            >
                                Back to Login
                            </button>
                        </div>
                    ) : (
                        <div className="w-full space-y-6 pt-2">
                            {error && (
                                <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-xl flex items-center gap-3 text-red-400 animate-in slide-in-from-top-2 duration-300">
                                    <AlertCircle size={18} />
                                    <p className="text-xs font-bold">{error}</p>
                                </div>
                            )}

                            {!email && !verifying && error ? (
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-widest hover:text-indigo-300 transition-colors"
                                >
                                    <ArrowLeft size={14} /> Request New Link
                                </Link>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Lock className="h-4 w-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full bg-[#1e1e1e] text-white text-sm rounded-2xl py-4 pl-12 pr-12 border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="New Password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Lock className="h-4 w-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full bg-[#1e1e1e] text-white text-sm rounded-2xl py-4 pl-12 pr-4 border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="Confirm Password"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 disabled:bg-indigo-500/50 uppercase tracking-widest text-xs mt-4"
                                    >
                                        {loading ? 'Processing...' : 'Change Password'}
                                    </button>
                                </form>
                            )}
                        </div>
                    )}

                    <div className="pt-4 border-t border-white/5 w-full">
                        <Link
                            to="/login"
                            className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
                        >
                            Return to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
