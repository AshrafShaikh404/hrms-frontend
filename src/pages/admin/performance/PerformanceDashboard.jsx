import React, { useState, useEffect, useContext } from 'react';
import performanceService from '../../../services/performance.service';
import ReactECharts from 'echarts-for-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ThemeContext } from '../../../context/ThemeContext';
import { Target, Activity, Star, Award, RefreshCcw, User, Calendar, CheckCircle2, AlertCircle, Play } from 'lucide-react';
import MetricTile from '../../../components/reports/MetricTile';
import ChartCard from '../../../components/reports/ChartCard';

const PerformanceDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [monitorData, setMonitorData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFinalizeModal, setShowFinalizeModal] = useState(false);
    const [selectedReview, setSelectedReview] = useState(null);
    const [hrNotes, setHrNotes] = useState('');
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, monitorRes] = await Promise.all([
                performanceService.getDashboardStats(),
                performanceService.getReviewMonitor()
            ]);
            setStats(statsRes);
            setMonitorData(monitorRes);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleFinalizeClick = (review) => {
        setSelectedReview(review);
        setHrNotes('');
        setShowFinalizeModal(true);
    };

    const handleFinalizeSubmit = async () => {
        if (!selectedReview) return;
        try {
            await performanceService.finalizeReview({
                reviewId: selectedReview._id,
                hrNotes
            });
            toast.success('Review finalized successfully!');
            setShowFinalizeModal(false);
            setSelectedReview(null);
            setHrNotes('');
            loadDashboardData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Finalization failed');
        }
    };

    if (loading) return (
        <div className="p-8 flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        </div>
    );

    // --- Chart Options ---
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#6366f1';
    const textColor = isDark ? '#cbd5e1' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const tooltipBg = isDark ? '#1e293b' : '#fff';
    const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
    const tooltipText = isDark ? '#f1f5f9' : '#1e293b';

    const deptOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
            axisPointer: { type: 'shadow' }
        },
        grid: { left: '3%', right: '4%', bottom: '3%', top: '5%', containLabel: true },
        xAxis: {
            type: 'category',
            data: stats?.deptPerformance?.map(d => d.name) || [],
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: textColor, interval: 0, rotate: 30 }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: gridColor, type: 'dashed' } },
            axisLabel: { color: textColor }
        },
        series: [
            {
                name: 'Avg Score',
                type: 'bar',
                data: stats?.deptPerformance?.map(d => d.score) || [],
                itemStyle: { color: primaryColor, borderRadius: [6, 6, 0, 0] },
                barMaxWidth: 30
            }
        ]
    };

    const pieData = stats?.statusDist?.map(s => ({
        name: s.status,
        value: s.count
    })) || [];

    const pieOption = {
        tooltip: {
            trigger: 'item',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText }
        },
        legend: {
            bottom: 0,
            left: 'center',
            textStyle: { color: textColor },
            icon: 'circle'
        },
        series: [
            {
                name: 'Review Status',
                type: 'pie',
                radius: ['45%', '75%'],
                center: ['50%', '42%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 12,
                    borderColor: isDark ? '#0f172a' : '#fff',
                    borderWidth: 2
                },
                label: { show: false },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 14,
                        fontWeight: 'bold',
                        color: textColor
                    }
                },
                data: pieData,
                color: [primaryColor, '#22c55e', '#eab308', '#ef4444', '#a855f7']
            }
        ]
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 p-4 md:p-8 max-w-[1600px] mx-auto min-h-screen">
            {/* Premium Header */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3">
                        Performance Dashboard
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Admin</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Real-time organizational performance metrics and review monitoring</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={loadDashboardData}
                        className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl hover:bg-primary/10 hover:text-primary transition-all border border-slate-100 dark:border-slate-700 active:scale-95"
                        title="Refresh Data"
                    >
                        <RefreshCcw className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => navigate('/performance/cycles')}
                        className="px-6 py-3 bg-[var(--color-primary)] text-white text-sm font-bold rounded-2xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 active:scale-95"
                    >
                        <Activity className="w-4 h-4" />
                        Manage Cycles
                    </button>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricTile
                    title="Active Reviews"
                    value={stats?.stats?.activeReviews || 0}
                    icon={<Target className="w-5 h-5" />}
                    trend={{ value: 'Across Active Cycles', isPositive: true }}
                />
                <MetricTile
                    title="Completion Rate"
                    value={`${stats?.stats?.completionRate || 0}%`}
                    icon={<Activity className="w-5 h-5 text-emerald-500" />}
                    trend={{ value: 'Finalized vs Total', isPositive: (stats?.stats?.completionRate > 50) }}
                />
                <MetricTile
                    title="Avg Score"
                    value={stats?.stats?.avgScore || '0.0'}
                    icon={<Star className="w-5 h-5 text-amber-500" />}
                    trend={{ value: 'System Average', isPositive: true }}
                />
                <MetricTile
                    title="Top Department"
                    value={stats?.stats?.topDept || 'N/A'}
                    icon={<Award className="w-5 h-5 text-purple-500" />}
                    trend={{ value: 'Highest Performance', isPositive: true }}
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ChartCard title="Department Performance">
                    <div className="h-80">
                        {stats?.deptPerformance?.length > 0 ? (
                            <ReactECharts option={deptOption} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 font-bold italic">No finalized reviews yet</div>
                        )}
                    </div>
                </ChartCard>

                <ChartCard title="Review Status Distribution">
                    <div className="h-80">
                        {stats?.statusDist?.length > 0 ? (
                            <ReactECharts option={pieOption} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 font-bold italic">No review data available</div>
                        )}
                    </div>
                </ChartCard>
            </div>

            {/* Review Monitor Premium Table */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-all">
                <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/20">
                    <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">Review Monitor</h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <User className="w-3.5 h-3.5" />
                        {monitorData.length} Reviews Total
                    </div>
                </div>
                <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Employee</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Review Cycle</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Goals</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Manager</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {monitorData.map((review) => (
                                <tr key={review._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary font-bold text-xs uppercase shadow-sm">
                                                {review.employeeId?.userId?.name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-slate-900 dark:text-white truncate max-w-[150px]">
                                                    {review.employeeId?.userId?.name || 'Unknown'}
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-medium">Employee #ID: {review.employeeId?._id?.slice(-6)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-bold">
                                            <Calendar className="w-3.5 h-3.5 opacity-40" />
                                            {review.cycleId?.name}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center">
                                        <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-bold">
                                            {review.goalCount || 0} Goals
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="text-sm text-slate-500 dark:text-slate-400 font-bold truncate">
                                            {review.managerId?.userId?.name || (
                                                <span className="text-slate-300 italic">Not Assigned</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2
                                            ${review.status === 'Finalized' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                                                review.status === 'PendingSelf' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' :
                                                    review.status === 'SelfSubmitted' ? 'bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary-light' :
                                                        'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                                            {review.status === 'Finalized' && <CheckCircle2 className="w-3 h-3" />}
                                            {review.status === 'PendingSelf' && <AlertCircle className="w-3 h-3" />}
                                            {review.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {review.status === 'SelfSubmitted' && (
                                                <button
                                                    onClick={() => navigate(`/performance/review/${review._id}`)}
                                                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-bold hover:bg-emerald-700 transition-all shadow-sm active:scale-95 uppercase tracking-widest flex items-center gap-2"
                                                >
                                                    <Play className="w-3 h-3 fill-current" />
                                                    Start
                                                </button>
                                            )}
                                            {(review.status === 'ManagerReviewed' || review.status === 'HRReviewed') && (
                                                <button
                                                    onClick={() => handleFinalizeClick(review)}
                                                    className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-xl text-[10px] font-bold hover:opacity-90 transition-all shadow-sm active:scale-95 uppercase tracking-widest"
                                                >
                                                    Finalize
                                                </button>
                                            )}
                                            {review.status === 'Finalized' && (
                                                <span className="text-[10px] font-black text-green-600 uppercase tracking-widest flex items-center gap-1 group-hover:scale-110 transition-transform">
                                                    ✓ Done
                                                </span>
                                            )}
                                            {review.status === 'PendingSelf' && (
                                                <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest">Waiting</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {monitorData.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-10 py-32 text-center text-slate-400 font-bold bg-slate-50/20 dark:bg-slate-900/10 rounded-b-3xl">
                                        <div className="flex flex-col items-center gap-3">
                                            <Activity className="w-10 h-10 opacity-10" />
                                            <span>No review records found</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Finalization Modal */}
            <AnimatePresence>
                {showFinalizeModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100 dark:border-slate-800 transition-colors"
                        >
                            <div className="bg-primary px-8 py-6">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Finalize Performance Review</h3>
                                <p className="text-white/80 mt-1 text-sm font-medium">
                                    Evaluation process for {selectedReview?.employeeId?.userId?.name}
                                </p>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 space-y-3 transition-colors">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Employee</span>
                                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{selectedReview?.employeeId?.userId?.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Cycle</span>
                                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{selectedReview?.cycleId?.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Goals Assigned</span>
                                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{selectedReview?.goalCount || 0}</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                        HR Notes <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
                                    </label>
                                    <textarea
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-medium min-h-[120px] resize-none dark:text-slate-200"
                                        value={hrNotes}
                                        onChange={(e) => setHrNotes(e.target.value)}
                                        placeholder="Add any final comments, recommendations, or notes for this review..."
                                    />
                                </div>

                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 flex items-start gap-3 transition-colors">
                                    <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-sm font-bold text-amber-900 dark:text-amber-400">Finalization is Permanent</h4>
                                        <p className="text-xs text-amber-700 dark:text-amber-500 font-medium mt-1">
                                            Once finalized, the review will be locked and the employee will be able to view their final score and rating. This action cannot be undone.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="px-8 py-6 bg-slate-50 dark:bg-slate-900 flex justify-end gap-3 border-t dark:border-slate-800 transition-colors">
                                <button
                                    onClick={() => {
                                        setShowFinalizeModal(false);
                                        setSelectedReview(null);
                                        setHrNotes('');
                                    }}
                                    className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleFinalizeSubmit}
                                    className="px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-[var(--color-primary)]/10 transition-all transform active:scale-95 flex items-center gap-2"
                                >
                                    <CheckCircle2 className="w-5 h-5" />
                                    Finalize Review
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PerformanceDashboard;
