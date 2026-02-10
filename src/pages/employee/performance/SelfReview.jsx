import React, { useState, useEffect } from 'react';
import performanceService from '../../../services/performance.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    ChevronDown,
    Save,
    CheckCircle2,
    MessageSquare,
    Star,
    Target,
    User,
    ChevronRight,
    Award,
    Clock,
    UserCheck
} from 'lucide-react';

const SelfReview = () => {
    const [cycles, setCycles] = useState([]);
    const [selectedCycleId, setSelectedCycleId] = useState('');
    const [review, setReview] = useState(null);
    const [goals, setGoals] = useState([]); // Goals for the cycle
    const [loading, setLoading] = useState(false);

    // Form State
    const [overallComments, setOverallComments] = useState('');
    const [goalReviews, setGoalReviews] = useState({}); // { goalId: { score: 5, comment: '' } }

    useEffect(() => {
        loadCycles();
    }, []);

    useEffect(() => {
        if (selectedCycleId) {
            loadReviewData(selectedCycleId);
        }
    }, [selectedCycleId]);

    const loadCycles = async () => {
        try {
            const data = await performanceService.getAllCycles();
            const filtered = data.filter(c => c.status === 'Active');
            setCycles(filtered);
            if (filtered.length > 0) setSelectedCycleId(filtered[0]._id);
        } catch (error) {
            toast.error('Failed to load cycles');
        }
    };

    const loadReviewData = async (cycleId) => {
        setLoading(true);
        try {
            const userGoals = await performanceService.getGoals(cycleId);
            setGoals(userGoals);

            const existingReview = await performanceService.getReview(cycleId);
            if (existingReview) {
                setReview(existingReview);
                setOverallComments(existingReview.selfReview?.comments || '');

                const gReviews = {};
                existingReview.goals.forEach(g => {
                    const gid = g.goalId?._id || g.goalId;
                    if (gid) {
                        gReviews[gid] = {
                            score: g.selfScore || 5,
                            comment: g.selfComment || ''
                        };
                    }
                });
                setGoalReviews(gReviews);
            } else {
                setReview(null);
                setOverallComments('');
                setGoalReviews({});
            }
        } catch (error) {
            console.error("[SELF_REVIEW_LOAD]", error);
            setReview(null);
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

        if (goals.some(g => !goalReviews[g._id]?.comment)) {
            toast.error('Please provide comments for all goals');
            return;
        }

        const goalData = goals.map(g => ({
            goalId: g._id,
            selfScore: goalReviews[g._id]?.score || 5,
            selfComment: goalReviews[g._id]?.comment || ''
        }));

        try {
            await performanceService.submitSelfReview({
                cycleId: selectedCycleId,
                goals: goalData,
                selfReview: overallComments
            });
            toast.success('Self-review submitted successfully!');
            loadReviewData(selectedCycleId);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Submission failed');
        }
    };

    if (loading && !cycles.length) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    const isReadOnly = review && review.status !== 'PendingSelf';

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto min-h-screen">
            {/* Premium Header */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-colors">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3">
                        Self Performance Review
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Reflection</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 uppercase text-[10px] tracking-widest leading-none">Record your achievements for this period</p>
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <select
                        className="pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-300 outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/20 transition-all"
                        value={selectedCycleId}
                        onChange={(e) => setSelectedCycleId(e.target.value)}
                    >
                        {cycles.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                        <ChevronDown className="w-4 h-4" />
                    </div>
                </div>
            </div>

            {cycles.length === 0 ? (
                <div className="py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 transition-colors">
                    <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-200 dark:text-slate-700">
                        <MessageSquare className="w-16 h-16" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">No Active Cycles</h3>
                        <p className="text-slate-400 dark:text-slate-500 font-medium max-w-[280px]">There are no performance cycles currently open for self-review submission.</p>
                    </div>
                </div>
            ) : goals.length === 0 ? (
                <div className="py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 transition-colors">
                    <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-200 dark:text-slate-700">
                        <Target className="w-16 h-16" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Goals Registry Empty</h3>
                        <p className="text-slate-400 dark:text-slate-500 font-medium max-w-[280px]">No goals have been assigned to you for this cycle. Please contact your manager.</p>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-8 pb-12 animate-in slide-in-from-bottom-4 duration-700">
                    <div className="grid grid-cols-1 gap-6">
                        <div className="flex items-center gap-3 px-4">
                            <Star className="text-primary w-5 h-5" />
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Goal-wise Evaluation</h3>
                        </div>
                        <AnimatePresence mode="popLayout">
                            {goals.map((goal, idx) => (
                                <motion.div
                                    key={goal._id}
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:shadow-xl hover:border-primary/20 group"
                                >
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                        <div className="space-y-6">
                                            <div className="flex flex-col gap-3">
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="px-3 py-1 bg-primary/10 text-primary dark:text-primary-light rounded-lg text-[10px] font-black uppercase tracking-widest border border-primary/10">
                                                        {goal.category}
                                                    </span>
                                                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                        Impact: {goal.weightage}%
                                                    </span>
                                                </div>
                                                <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-primary transition-colors uppercase tracking-tight">
                                                    {goal.title}
                                                </h3>
                                                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed bg-slate-50/50 dark:bg-slate-800/30 p-5 rounded-[1.5rem] border border-slate-50 dark:border-slate-800">
                                                    {goal.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="lg:border-l border-slate-100 dark:border-slate-800 lg:pl-10 space-y-8">
                                            <div className="space-y-4">
                                                <label className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                                    <CheckCircle2 color="currentColor" className="text-emerald-500 w-4 h-4" />
                                                    Self Rating (1-5)
                                                </label>
                                                <div className="flex gap-2">
                                                    {[1, 2, 3, 4, 5].map(val => (
                                                        <button
                                                            key={val}
                                                            type="button"
                                                            disabled={isReadOnly}
                                                            onClick={() => handleGoalChange(goal._id, 'score', val)}
                                                            className={`flex-1 h-14 rounded-2xl font-black text-xl transition-all relative overflow-hidden active:scale-95
                                                                ${(goalReviews[goal._id]?.score || 5) === val
                                                                    ? 'bg-primary text-white shadow-xl shadow-primary/20 ring-4 ring-primary/10'
                                                                    : 'bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                        >
                                                            {val}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest flex items-center gap-2">
                                                    <MessageSquare size={14} className="text-primary" />
                                                    Achievements & Justification
                                                </label>
                                                <textarea
                                                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-3xl p-6 font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-4 focus:ring-primary/5 transition-all text-sm resize-none min-h-[140px] placeholder:text-slate-300 dark:placeholder:text-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
                                                    value={goalReviews[goal._id]?.comment || ''}
                                                    onChange={(e) => handleGoalChange(goal._id, 'comment', e.target.value)}
                                                    disabled={isReadOnly}
                                                    placeholder="Detail your highlights for this target..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 md:p-14 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                        <div className="flex flex-col md:flex-row gap-10">
                            <div className="md:w-1/3 space-y-6">
                                <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500">
                                    <Award className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight uppercase">Executive Summary</h3>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-3 leading-relaxed">
                                        Think about your overall impact, key learnings, and areas where you've leveled up during this period.
                                    </p>
                                </div>
                            </div>
                            <div className="flex-1">
                                <textarea
                                    className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-[2.5rem] p-8 md:p-10 font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-8 focus:ring-primary/5 transition-all text-lg min-h-[300px] shadow-inner placeholder:text-slate-300 dark:placeholder:text-slate-800 disabled:opacity-60"
                                    value={overallComments}
                                    onChange={(e) => setOverallComments(e.target.value)}
                                    disabled={isReadOnly}
                                    placeholder="Summarize your performance cycle journey..."
                                />
                            </div>
                        </div>
                    </div>

                    {!isReadOnly ? (
                        <div className="flex justify-end pt-4 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none items-center sticky bottom-8">
                            <div className="hidden md:flex items-center gap-3 text-slate-400">
                                <UserCheck size={18} />
                                <span className="text-xs font-bold italic leading-none">Once submitted, this review will move to your manager for evaluation.</span>
                            </div>
                            <button
                                type="submit"
                                className="w-full md:w-auto px-12 py-5 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/30 hover:opacity-90 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
                            >
                                <Save className="w-5 h-5" />
                                Submit Self-Review
                            </button>
                        </div>
                    ) : (
                        <div className="bg-primary px-10 py-12 rounded-[3.5rem] text-white shadow-2xl shadow-primary/20 text-center relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl transition-all duration-700 group-hover:bg-white/20" />
                            <div className="relative z-10 space-y-4">
                                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/20">
                                    <Award className="w-8 h-8" />
                                </div>
                                <h4 className="text-4xl font-black tracking-tighter uppercase">Submission Complete</h4>
                                <p className="text-white/80 font-bold text-lg max-w-lg mx-auto leading-relaxed">Your self-reflection has been archived. Your manager and the performance committee will now begin the evaluation process.</p>
                                <div className="mt-8 inline-flex items-center gap-2 px-6 py-2 bg-white/20 rounded-full text-[11px] font-black uppercase tracking-widest backdrop-blur-md border border-white/30">
                                    <Clock className="w-3 h-3" />
                                    Cycle Progress: Manager Evaluation Stage
                                </div>
                            </div>
                        </div>
                    )}
                </form>
            )}
        </div>
    );
};

export default SelfReview;
