import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, RefreshCw, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIInsightsWidget = () => {
    const [insight, setInsight] = useState('');
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    // Cache key based on user ID and date to avoid excessive API calls
    const cacheKey = `ai_insight_${user._id}_${new Date().toISOString().split('T')[0]}`;

    const fetchInsight = async (forceRefresh = false) => {
        setLoading(true);

        // specific logic to check cache if not forcing refresh
        if (!forceRefresh) {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                setInsight(cached);
                setLoading(false);
                return;
            }
        }

        try {
            const res = await api.get('/ai/insights');
            if (res.success) {
                setInsight(res.data.insight);
                localStorage.setItem(cacheKey, res.data.insight);
            }
        } catch (err) {
            console.error('Failed to fetch AI insights', err);
            setInsight("I'm unable to connect to the brain right now. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInsight();
    }, []);

    return (
        <div className="relative group">
            {/* Gradient Border Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 rounded-[2rem] opacity-75 group-hover:opacity-100 transition duration-1000 blur-sm group-hover:blur-md"></div>

            <div className="relative bg-white dark:bg-slate-900 rounded-[1.8rem] p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between shadow-xl">

                {/* Icon & Title */}
                <div className="flex items-center gap-4 min-w-[200px]">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white">
                        <Sparkles className="w-7 h-7" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">AI Insights</h3>
                        <p className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500 uppercase tracking-widest">
                            Smart Summary
                        </p>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 w-full relative min-h-[60px] flex items-center">
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2 text-slate-400 font-medium"
                            >
                                <Bot className="w-5 h-5 animate-bounce" />
                                <span className="animate-pulse">Analyze data & generating insights...</span>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="content"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed"
                            >
                                {insight}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Refresh Button */}
                <button
                    onClick={() => fetchInsight(true)}
                    disabled={loading}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all disabled:opacity-50"
                    title="Refresh Insights"
                >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>
        </div>
    );
};

export default AIInsightsWidget;
