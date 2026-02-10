import React, { useState, useEffect } from 'react';
import performanceService from '../../../services/performance.service';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Target,
    TrendingUp,
    Calendar,
    Award,
    Activity,
    ClipboardList,
    CheckCircle2,
    Clock,
    Layout
} from 'lucide-react';

const MyGoals = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadGoals();
    }, []);

    const loadGoals = async () => {
        try {
            const data = await performanceService.getGoals();
            setGoals(data);
        } catch (error) {
            console.error("Failed to load goals");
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
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3">
                        My Performance Goals
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Individual</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Track your objectives and mission-critical KPIs</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                        <Target className="w-4 h-4 text-primary" />
                        {goals.length} Active Targets
                    </div>
                </div>
            </div>

            {goals.length === 0 ? (
                <div className="py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 transition-colors">
                    <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-200 dark:text-slate-700">
                        <ClipboardList className="w-16 h-16" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">No Goals Assigned</h3>
                        <p className="text-slate-400 dark:text-slate-500 font-medium max-w-[280px]">Your performance targets will appear here once finalized by your manager.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {goals.map((goal, idx) => (
                            <motion.div
                                key={goal._id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:-translate-y-2 transition-all group flex flex-col"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-primary/10 bg-primary/5 text-primary`}>
                                        {goal.category}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Impact</div>
                                        <div className="text-2xl font-black text-primary">{goal.weightage}%</div>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-8">
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-primary transition-colors">
                                        {goal.title}
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed line-clamp-3">
                                        {goal.description}
                                    </p>
                                </div>

                                <div className="mt-auto space-y-6">
                                    {/* Cycle Info */}
                                    <div className="flex items-center gap-3 py-4 border-t border-slate-50 dark:border-slate-800/50">
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <Calendar className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Review Cycle</p>
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{goal.cycleId?.name}</p>
                                        </div>
                                    </div>

                                    {/* Progress Status Bar Replacement */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest mb-1">
                                            <span className="text-slate-400">Current Status</span>
                                            <span className={goal.status === 'Completed' ? 'text-emerald-500' : 'text-primary'}>
                                                {goal.status}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: goal.status === 'Completed' ? '100%' : '60%' }}
                                                className={`h-full rounded-full ${goal.status === 'Completed' ? 'bg-emerald-500' : 'bg-primary shadow-[0_0_10px_rgba(var(--color-primary-rgb),0.5)]'}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-2">
                                        <span className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm
                                            ${goal.status === 'Completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200' :
                                                goal.status === 'InProgress' ? 'bg-primary/10 text-primary border-primary/20' :
                                                    'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-100'}`}>
                                            {goal.status === 'Completed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                                            {goal.status}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default MyGoals;
