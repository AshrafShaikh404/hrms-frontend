import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import performanceService from '../../../services/performance.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    Star,
    MessageSquare,
    Save,
    CheckCircle2,
    User,
    Info,
    Calendar,
    Target,
    Award,
    TrendingUp,
    AlertCircle
} from 'lucide-react';
import { ThemeContext } from '../../../context/ThemeContext';

const ReviewEmployee = () => {
    const { id } = useParams(); // reviewId
    const navigate = useNavigate();
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [overallFeedback, setOverallFeedback] = useState('');
    const [goalReviews, setGoalReviews] = useState({}); // { goalId: { score: 1-5, comment: '' } }

    useEffect(() => {
        loadReview();
    }, [id]);

    const loadReview = async () => {
        try {
            setLoading(true);
            const data = await performanceService.getReviewMonitor();
            const found = data.find(r => r._id === id);

            if (!found) {
                toast.error('Review record not found');
                navigate('/admin/performance/dashboard');
                return;
            }

            // Fetch detailed review with goals
            const details = await performanceService.getReview(found.cycleId?._id, found.employeeId?._id);
            setReview(details);
            setOverallFeedback(details.managerReview?.feedback || '');

            const gReviews = {};
            details.goals.forEach(g => {
                const gid = g.goalId?._id || g.goalId;
                gReviews[gid] = {
                    score: g.managerScore || g.selfScore || 3,
                    comment: g.managerComment || ''
                };
            });
            setGoalReviews(gReviews);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load review details');
        } finally {
            setLoading(false);
        }
    };

    const handleGoalChange = (goalId, field, value) => {
        setGoalReviews(prev => ({
            ...prev,
            [goalId]: {
                ...prev[goalId],
                [field]: value
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate
        const missingScores = review.goals.some(g => !goalReviews[g.goalId?._id || g.goalId]?.score);
        if (missingScores) {
            toast.error('Please provide scores for all goals');
            return;
        }

        try {
            setIsSaving(true);
            const goalData = review.goals.map(g => ({
                goalId: g.goalId?._id || g.goalId,
                managerScore: goalReviews[g.goalId?._id || g.goalId]?.score,
                managerComment: goalReviews[g.goalId?._id || g.goalId]?.comment
            }));

            await performanceService.submitManagerReview({
                reviewId: id,
                goals: goalData,
                managerReview: overallFeedback
            });

            toast.success('Evaluation submitted successfully');
            navigate('/admin/performance/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Submission failed');
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );
    if (!review) return null;

    const employeeName = review.employeeId?.userId?.name || review.employeeId?.personalInfo?.name || 'Employee';

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto min-h-screen">
            {/* Header Navigation */}
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 bg-white dark:bg-slate-900 text-slate-400 hover:text-primary rounded-xl border border-slate-100 dark:border-slate-800 transition-all active:scale-95 shadow-sm"
                >
                    <ChevronLeft size={20} />
                </button>
                <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Performance / Review Management</div>
            </div>

            {/* Premium Header Card */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden transition-colors">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />

                <div className="relative z-10 flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[2rem] bg-primary flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-primary/20">
                        {employeeName.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-2">{employeeName}</h1>
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-700">
                                <Target size={14} className="text-primary" />
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{review.cycleId?.name}</span>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border
                                ${review.status === 'Finalized' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200' :
                                    'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200'}`}>
                                {review.status}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 flex gap-4 w-full md:w-auto">
                    <div className="flex-1 md:flex-none p-6 bg-slate-50/50 dark:bg-slate-800/40 rounded-3xl border border-slate-100 dark:border-slate-800/50 flex flex-col items-center justify-center min-w-[120px]">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Goals</span>
                        <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">{review.goals?.length || 0}</span>
                    </div>
                    <div className="flex-1 md:flex-none p-6 bg-primary/5 dark:bg-primary/10 rounded-3xl border border-primary/10 flex flex-col items-center justify-center min-w-[120px]">
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Self Score</span>
                        <span className="text-2xl font-black text-primary leading-none">
                            {review.goals?.reduce((acc, g) => acc + (g.selfScore || 0), 0) / (review.goals?.length || 1) % 1 === 0
                                ? (review.goals?.reduce((acc, g) => acc + (g.selfScore || 0), 0) / (review.goals?.length || 1))
                                : (review.goals?.reduce((acc, g) => acc + (g.selfScore || 0), 0) / (review.goals?.length || 1)).toFixed(1)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Employee Self-Reflection Strip */}
            <div className="bg-primary px-8 py-6 rounded-[2rem] text-white shadow-xl shadow-primary/10 flex flex-col md:flex-row items-start md:items-center gap-4 relative overflow-hidden group">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl transition-all duration-700 group-hover:bg-white/20" />
                <div className="p-3 bg-white/20 rounded-2xl border border-white/20 shrink-0">
                    <MessageSquare size={20} className="text-white" />
                </div>
                <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-80 block mb-1">Employee Self-Reflection</span>
                    <p className="font-bold text-sm leading-relaxed italic opacity-95">
                        "{review.selfReview?.comments || "The employee has not provided a general summary for this review cycle."}"
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Goal Evaluation Grid */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 px-4">
                        <TrendingUp className="text-primary w-5 h-5" />
                        <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Core KPI Evaluation</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {review.goals.map((g, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:shadow-xl hover:border-primary/20 group"
                            >
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                    {/* Evaluation Context */}
                                    <div className="space-y-8">
                                        <div className="flex flex-col gap-4">
                                            <div className="flex flex-wrap gap-2">
                                                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                    {g.goalId?.category || 'General KPI'}
                                                </span>
                                                <span className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-[10px] font-black uppercase tracking-widest border border-primary/10">
                                                    Impact: {g.goalId?.weightage}%
                                                </span>
                                            </div>
                                            <h4 className="text-2xl font-black text-slate-800 dark:text-white leading-tight group-hover:text-primary transition-colors">
                                                {g.goalId?.title}
                                            </h4>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed bg-slate-50/50 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-50 dark:border-slate-800/50">
                                                {g.goalId?.description}
                                            </p>
                                        </div>

                                        <div className="p-6 bg-slate-50/50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800/50 space-y-4">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-2 text-primary">
                                                    <User size={16} />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Employee Submission</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-slate-900 rounded-full shadow-sm">
                                                    <span className="text-[10px] font-black text-slate-400 mr-1">RATING:</span>
                                                    <span className="text-xs font-black text-primary">{g.selfScore || '-'}/5</span>
                                                </div>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute -left-3 top-0 bottom-0 w-1 bg-primary/20 rounded-full" />
                                                <p className="text-sm text-slate-600 dark:text-slate-400 font-bold italic leading-relaxed pl-3">
                                                    "{g.selfComment || "No specific comments provided for this KPI."}"
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Manager Evaluation Input */}
                                    <div className="lg:border-l border-slate-100 dark:border-slate-800 lg:pl-10 flex flex-col gap-8">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                                    <Star className="text-amber-500 fill-amber-500 w-4 h-4" />
                                                    Assign Score (1-5)
                                                </label>
                                                {goalReviews[g.goalId?._id || g.goalId]?.score && (
                                                    <span className="text-[10px] font-black text-emerald-600 uppercase">✓ Selected</span>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                {[1, 2, 3, 4, 5].map(val => (
                                                    <button
                                                        key={val}
                                                        type="button"
                                                        onClick={() => handleGoalChange(g.goalId?._id || g.goalId, 'score', val)}
                                                        className={`flex-1 h-14 rounded-2xl font-black text-xl transition-all relative overflow-hidden active:scale-95
                                                            ${goalReviews[g.goalId?._id || g.goalId]?.score === val
                                                                ? 'bg-primary text-white shadow-xl shadow-primary/20 ring-4 ring-primary/10'
                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                            }`}
                                                    >
                                                        {val}
                                                        {goalReviews[g.goalId?._id || g.goalId]?.score === val && (
                                                            <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4 flex-1">
                                            <label className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                                <Award className="w-4 h-4" />
                                                Reviewer Justification
                                            </label>
                                            <textarea
                                                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-3xl p-6 font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-4 focus:ring-primary/5 transition-all text-sm resize-none h-full min-h-[160px] placeholder:text-slate-300 dark:placeholder:text-slate-700"
                                                placeholder="Detail employee performance, achievements or gaps related to this specific goal..."
                                                value={goalReviews[g.goalId?._id || g.goalId]?.comment || ''}
                                                onChange={(e) => handleGoalChange(g.goalId?._id || g.goalId, 'comment', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Final Review Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 md:p-14 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                    <div className="flex flex-col md:flex-row gap-10">
                        <div className="md:w-1/3 space-y-6">
                            <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary">
                                <Award className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight uppercase">Executive Summary</h3>
                                <p className="text-slate-500 dark:text-slate-400 font-medium mt-3 leading-relaxed">
                                    Provide a comprehensive assessment of the employee's performance cycle. Highlight major wins, critical growth areas, and future roadmap.
                                </p>
                            </div>
                        </div>
                        <div className="flex-1">
                            <textarea
                                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-[2.5rem] p-8 md:p-10 font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-8 focus:ring-primary/5 transition-all text-lg min-h-[300px] shadow-inner placeholder:text-slate-300 dark:placeholder:text-slate-800"
                                placeholder="Write the final evaluation summary here..."
                                value={overallFeedback}
                                onChange={(e) => setOverallFeedback(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none flex flex-col md:flex-row justify-between items-center gap-6 sticky bottom-8">
                    <div className="flex items-center gap-4 text-slate-400 dark:text-slate-600">
                        <AlertCircle className="w-6 h-6" />
                        <div className="text-xs font-bold italic leading-tight max-w-[300px]">
                            Ensure all goal ratings are filled. Once submitted, the review transitions to HR for final sign-off.
                        </div>
                    </div>
                    <div className="flex gap-4 w-full md:w-auto">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex-1 md:flex-none px-8 py-4 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200 active:scale-95"
                        >
                            Back to Dashboard
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex-1 md:flex-none px-12 py-4 bg-[var(--color-primary)] text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-[0_15px_30px_rgba(var(--color-primary-rgb),0.3)] hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            <Save className="w-5 h-5" />
                            {isSaving ? 'Processing...' : 'Submit Final Review'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ReviewEmployee;
