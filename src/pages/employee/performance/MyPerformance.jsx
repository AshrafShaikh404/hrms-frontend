import React, { useState, useEffect } from 'react';
import performanceService from '../../../services/performance.service';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Award,
    Calendar,
    ChevronDown,
    TrendingUp,
    User,
    Star,
    Clock,
    CheckCircle2,
    AlertCircle,
    Layout,
    Activity,
    Target
} from 'lucide-react';
import MetricTile from '../../../components/reports/MetricTile';
import ChartCard from '../../../components/reports/ChartCard';

const MyPerformance = () => {
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [cycleId, setCycleId] = useState('');
    const [cycles, setCycles] = useState([]);

    useEffect(() => {
        loadCycles();
    }, []);

    useEffect(() => {
        if (cycleId) {
            loadReview(cycleId);
        }
    }, [cycleId]);

    const loadCycles = async () => {
        try {
            const data = await performanceService.getAllCycles();
            const relevant = data.filter(c => c.status !== 'Draft');
            setCycles(relevant);
            if (relevant.length > 0) {
                const active = relevant.find(c => c.status === 'Active') || relevant[0];
                setCycleId(active._id);
            }
        } catch (error) {
            console.error("Failed cycles", error);
        }
    };

    const loadReview = async (id) => {
        setLoading(true);
        try {
            const data = await performanceService.getReview(id);
            setReview(data);
        } catch (error) {
            console.error("Failed review", error);
            setReview(null);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto min-h-screen">
            {/* Premium Header */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-colors">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3 lowercase first-letter:uppercase">
                        Performance Results
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Personal</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 uppercase text-[10px] tracking-widest">Growth Tracking & Cycle Evaluations</p>
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                        <Calendar className="w-4 h-4" />
                    </div>
                    <select
                        className="pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-300 outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/20 transition-all"
                        value={cycleId}
                        onChange={e => setCycleId(e.target.value)}
                    >
                        {cycles.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                        <ChevronDown className="w-4 h-4" />
                    </div>
                </div>
            </div>

            {!review ? (
                <div className="py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 transition-colors">
                    <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-200 dark:text-slate-700">
                        <Award className="w-16 h-16" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">No Results Found</h3>
                        <p className="text-slate-400 dark:text-slate-500 font-medium max-w-[280px]">Evaluation data for this cycle is not yet available or processed.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
                    {/* Key Metrics Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <MetricTile
                            title="Evaluation Status"
                            value={review.status}
                            icon={<Activity className="w-5 h-5 text-primary" />}
                            trend={{ value: 'Cycle Stage', isPositive: true }}
                        />
                        <MetricTile
                            title="Overall Score"
                            value={review.finalScore ? `${review.finalScore}%` : 'Pending'}
                            icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}
                            trend={{ value: 'Performance %', isPositive: true }}
                        />
                        <MetricTile
                            title="Total KPIs"
                            value={review.goals?.length || 0}
                            icon={<Target className="w-5 h-5 text-amber-500" />}
                            trend={{ value: 'Assigned Metrics', isPositive: true }}
                        />
                        <MetricTile
                            title="Final Rating"
                            value={review.finalRating || 'TBD'}
                            icon={<Star className="w-5 h-5 text-purple-500" />}
                            trend={{ value: 'Grade Level', isPositive: true }}
                        />
                    </div>

                    {/* Summary Card and Manager Feedback */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* Manager Review Section */}
                            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden h-full">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl" />
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Award size={24} />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Manager Summary</h3>
                                </div>

                                {review.managerReview ? (
                                    <div className="bg-slate-50 dark:bg-slate-800/40 p-8 rounded-3xl border border-slate-50 dark:border-slate-800 shadow-inner">
                                        <p className="text-slate-600 dark:text-slate-400 font-bold italic leading-relaxed text-lg">
                                            "{review.managerReview.feedback}"
                                        </p>
                                        <div className="mt-6 flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-black text-xs">
                                                {review.reviewerId?.personalInfo?.name?.charAt(0) || 'M'}
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reviewed By</p>
                                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{review.reviewerId?.personalInfo?.name || 'Your Manager'}</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-amber-50 dark:bg-amber-900/20 p-8 rounded-3xl border border-amber-100 dark:border-amber-900/30 flex items-center gap-4">
                                        <Clock className="text-amber-500 w-8 h-8 shrink-0 animate-pulse" />
                                        <div>
                                            <h4 className="text-amber-800 dark:text-amber-400 font-black uppercase text-sm">Review Pending</h4>
                                            <p className="text-amber-700/80 dark:text-amber-500/80 text-xs font-medium">Your manager's finalized feedback will appear here once the cycle is closed.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Side Column: Timeline/General Info */}
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Performance Context</h4>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500 border border-indigo-100 dark:border-indigo-800">
                                            <User size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest leading-none mb-1">Self Reflection</p>
                                            <p className="text-sm font-bold text-slate-600 dark:text-slate-400 italic line-clamp-3 leading-relaxed">"{review.selfReview?.comments || "No general comments provided."}"</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 border border-amber-100 dark:border-amber-800">
                                            <TrendingUp size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest leading-none mb-1">Growth Index</p>
                                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Evaluating against {review.goals?.length} core objectives this period.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-3 group active:scale-95">
                                <Layout className="w-4 h-4 transition-transform group-hover:rotate-12" />
                                Export Evaluation.pdf
                            </button>
                        </div>
                    </div>

                    {/* Detailed Goal Breakdown Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-all">
                        <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/20">
                            <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">Goal-wise Evaluation Breakdown</h3>
                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                <Layout className="w-3.5 h-3.5" />
                                Interactive View
                            </div>
                        </div>
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">KPI Detail</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Weight</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Self Score</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Manager Score</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Feedback Snapshot</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                    {review.goals.map((goal, idx) => (
                                        <tr key={idx} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-8 py-6 max-w-[300px]">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-black text-primary uppercase tracking-widest leading-none mb-1">{goal.goalId?.category}</span>
                                                    <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{goal.goalId?.title}</div>
                                                    <p className="text-[10px] text-slate-500 font-medium truncate group-hover:whitespace-normal group-hover:overflow-visible transition-all">{goal.goalId?.description}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <span className="text-sm font-black text-slate-400">{goal.goalId?.weightage}%</span>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-sm font-black text-slate-700 dark:text-slate-300">
                                                    {goal.selfScore}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border text-sm font-black ${review.status === 'Finalized' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-800 text-slate-200 dark:text-slate-700 border-slate-100 dark:border-slate-700 animate-pulse'}`}>
                                                    {review.status === 'Finalized' ? goal.managerScore : '?'}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                {review.status === 'Finalized' ? (
                                                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 italic bg-green-50/30 dark:bg-green-900/10 p-3 rounded-xl border border-green-50/50 dark:border-green-800/50 line-clamp-2 hover:line-clamp-none transition-all">
                                                        "{goal.managerComment || "Performance aligned with target expectations."}"
                                                    </p>
                                                ) : (
                                                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-700 bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                                                        <Clock size={12} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Hidden until finalized</span>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyPerformance;
