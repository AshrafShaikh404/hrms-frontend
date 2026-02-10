import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // Background Images Array for Slideshow
    const bgImages = [
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1950&q=80", // Office
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1950&q=80", // Meeting room
        "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1950&q=80", // Modern workspace
        "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1950&q=80"  // Team working
    ];

    const [resetSent, setResetSent] = useState(false);

    const { login, forgotPassword } = useAuth();
    const navigate = useNavigate();

    // Slideshow Effect
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prevIndex) => (prevIndex + 1) % bgImages.length);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await login(email, password);
            if (res.user.mustChangePassword) {
                navigate('/reset-password-required');
            } else {
                navigate('/');
            }
        } catch (err) {
            console.error(err);
            const msg = err.code?.includes('auth/')
                ? 'Invalid email or password. Please try again.'
                : err.response?.data?.message || 'Authentication failed';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            setError('Please enter your email first to receive a reset link');
            return;
        }
        try {
            await forgotPassword(email);
            setResetSent(true);
            setError('');
        } catch (err) {
            setError('Failed to send reset email. Verify your address.');
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#1e1e1e] p-4 lg:p-0 relative overflow-hidden">
            {/* Animation Styles */}
            <style>
                {`
                    @keyframes pan-image {
                        0% { background-position: 0% 50%; }
                        50% { background-position: 100% 50%; }
                        100% { background-position: 0% 50%; }
                    }
                    .animate-pan-image {
                        animation: pan-image 30s ease-in-out infinite;
                        background-size: 120% 120%;
                    }
                `}
            </style>

            {/* Dynamic Background for whole page (blurred) - Uses current image */}
            <div
                className="absolute inset-0 bg-cover bg-center opacity-20 blur-3xl animate-pan-image transition-all duration-1000"
                style={{ backgroundImage: `url(${bgImages[currentImageIndex]})` }}
            ></div>

            {/* Main Card Container */}
            <div className="flex flex-col lg:flex-row w-full max-w-[1000px] h-[600px] bg-[#2d2d2d] rounded-2xl overflow-hidden shadow-2xl relative z-10">

                {/* Left Side - Welcome Slideshow */}
                <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 overflow-hidden group">

                    {/* Slideshow Images */}
                    {bgImages.map((img, index) => (
                        <div
                            key={index}
                            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                                }`}
                            style={{ backgroundImage: `url(${img})` }}
                        >
                            <div className={`absolute inset-0 bg-black/40 ${index === currentImageIndex ? 'scale-105 transition-transform duration-[10000ms] ease-linear' : ''}`}></div>
                        </div>
                    ))}

                    {/* Dark Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-black/30"></div>

                    {/* Welcome Card content */}
                    <div className="relative z-10 text-center w-full max-w-sm p-8 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-xl transition-transform transform group-hover:scale-[1.02]">
                        <p className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-4 opacity-80 border-b border-white/20 pb-2 inline-block">Secure Access</p>
                        <h2 className="text-3xl font-black text-white mb-2 leading-tight">WELCOME TO</h2>
                        <div className="w-16 h-16 bg-gradient-to-tr from-orange-500 to-pink-500 rounded-xl mx-auto my-6 flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                            <span className="text-white font-black text-2xl">HR</span>
                        </div>
                        <p className="text-white/90 text-sm font-bold tracking-wide">TechHR Systems</p>
                        <p className="text-white/60 text-xs mt-1 uppercase tracking-wider">Employee Portal</p>
                    </div>
                </div>

                {/* Right Side - Login Form (Dark Mode) */}
                <div className="flex-1 bg-[#18181b] flex flex-col justify-center p-12 lg:p-16 relative">
                    <div className="hidden lg:block absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-[#18181b] rotate-45 transform border-l border-b border-[#2d2d2d]/0"></div>

                    <div className="w-full max-w-sm mx-auto">
                        <div className="mb-10 text-center lg:text-left">
                            <div className="flex items-center gap-2 justify-center lg:justify-start mb-2">
                                <div className="p-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                </div>
                                <h2 className="text-2xl font-bold text-white">Tech<span className="text-slate-400">HR</span></h2>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-xs font-bold text-center">
                                {error}
                            </div>
                        )}

                        {resetSent && (
                            <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-emerald-400 text-xs font-bold text-center">
                                Reset link sent! Check your inbox.
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Email Input */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-[#27272a] text-white text-sm rounded-xl py-3.5 pl-12 pr-4 border border-[#3f3f46] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                    placeholder="john.smith@gmail.com"
                                />
                            </div>

                            {/* Password Input */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-[#27272a] text-white text-sm rounded-xl py-3.5 pl-12 pr-12 border border-[#3f3f46] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600 shadow-inner"
                                    placeholder="Password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-slate-500 hover:text-slate-300"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                                <label className="flex items-center gap-2 cursor-pointer hover:text-slate-300 transition-colors">
                                    <input type="checkbox" className="rounded bg-[#27272a] border-[#3f3f46] text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3" />
                                    Remember me
                                </label>
                                <button
                                    type="button"
                                    onClick={handleForgotPassword}
                                    className="hover:text-blue-400 transition-colors font-bold uppercase tracking-tighter"
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#6366f1] hover:bg-[#5558e6] text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98] mt-4 uppercase tracking-wider text-sm"
                            >
                                {loading ? 'Validating ID...' : 'Sign In'}
                            </button>
                        </form>

                        <div className="mt-8 text-center border-t border-[#27272a] pt-6">
                            <p className="text-[10px] text-slate-600">© 2026 TechHR - Developed by CodeLytical</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;