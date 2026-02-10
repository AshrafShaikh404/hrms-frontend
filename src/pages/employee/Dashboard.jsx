import { useState, useEffect, useContext } from 'react';
import ReactECharts from 'echarts-for-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatCardSkeleton, ChartCardSkeleton } from '../../components/dashboard/Skeleton';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import { ThemeContext } from '../../context/ThemeContext';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const EmployeeDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    useEffect(() => {
        fetchDashboard();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/dashboard/employee');
            if (res.success) {
                setData(res.data);
            }
        } catch (err) {
            console.error('Failed to load dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-4 sm:p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
                <div className="flex justify-between items-end mb-8">
                    <div className="w-64 h-8 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
                    <div className="w-32 h-10 bg-slate-100 dark:bg-slate-800 rounded animate-pulse hidden lg:block"></div>
                </div>
                <div className="h-48 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] animate-pulse"></div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => <StatCardSkeleton key={i} />)}
                </div>
                <ChartCardSkeleton />
            </div>
        );
    }

    if (!data) return (
        <div className="p-8 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 m-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <p className="font-black text-xl text-slate-900 dark:text-white">Service Unavailable</p>
            <p className="mt-2 text-slate-400 dark:text-slate-500 font-medium font-medium">Failed to load dashboard data. Please check your connection.</p>
            <button onClick={fetchDashboard} className="mt-6 px-8 py-2.5 bg-indigo-600 dark:bg-indigo-700 text-white rounded-full font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none">
                Retry Connection
            </button>
        </div>
    );

    const { employee, widgets, leaveBalance, charts, pendingRequests, upcomingLeaves } = data;

    // --- Chart Options ---
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#6366f1';
    const textColor = isDark ? '#cbd5e1' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const tooltipBg = isDark ? '#1e293b' : '#fff';
    const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
    const tooltipText = isDark ? '#f1f5f9' : '#1e293b';

    // 1. Daily Performance (Bar)
    const attendOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
            axisPointer: { type: 'shadow' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '5%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: charts.dailyAttendance?.map((item) => new Date(item.date).getDate()) || [],
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: textColor }
        },
        yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: gridColor, type: 'dashed' } },
            axisLabel: { color: textColor }
        },
        series: [
            {
                name: 'Hours',
                type: 'bar',
                data: charts.dailyAttendance?.map((item) => item.hours || 0) || [],
                itemStyle: { color: primaryColor, borderRadius: [4, 4, 0, 0] },
                barMaxWidth: 12
            }
        ]
    };

    // 2. Leave Distribution (Pie)
    const leaveChartData = leaveBalance?.map(item => ({
        name: item.type,
        value: item.remaining
    })) || [];

    const leaveOption = {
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
                name: 'Leave Balance',
                type: 'pie',
                radius: ['50%', '80%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: isDark ? '#1e293b' : '#fff',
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
                data: leaveChartData
            }
        ]
    };

    const StatusBadge = ({ status }) => {
        const colors = {
            Present: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/50',
            Absent: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/50',
            Late: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50',
            'Not Marked': 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-700',
            OnLeave: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/50'
        };
        return (
            <span className={`px-4 py-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest border ${colors[status] || colors['Not Marked']} transition-colors`}>
                {status}
            </span>
        );
    };

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 md:space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
            {/* Header with Clock */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 sm:gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                        Welcome back{employee ? `, ${employee.name.split(' ')[0]}` : ''}! 👋
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">
                        {employee ? `${employee.department} • ${employee.designation}` : 'Loading profile...'}
                    </p>
                </div>
                <div className="flex flex-col items-start sm:items-end group">
                    <span className="text-3xl sm:text-5xl font-black text-primary dark:text-primary-light font-mono tracking-tighter transition-colors">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] sm:text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mt-1">
                        {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </span>
                </div>
            </div>

            {/* Today's Status Hero Card */}
            <div className="bg-primary rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-12 text-white shadow-2xl shadow-primary/30 relative overflow-hidden group transition-all duration-500">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-colors duration-700"></div>
                <div className="relative z-10">
                    <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.4em] opacity-80 border-l-2 border-white/40 pl-4 mb-6">Internal Workforce Portal</p>
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-10">
                        <div className="space-y-6">
                            <h1 className="text-3xl sm:text-6xl font-black tracking-tighter leading-tight">
                                Elevate Your <br />
                                Professional <span className="text-white/60">Journey</span>
                            </h1>
                            <div className="flex flex-wrap items-center gap-4">
                                <StatusBadge status={widgets.todayStatus} />
                                {widgets.checkInTime && (
                                    <div className="bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/10">
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Punched In</p>
                                        <p className="font-black text-lg">{new Date(widgets.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 lg:border-l lg:border-white/10 lg:pl-12">
                            <div className="space-y-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Daily Hours</p>
                                <p className="text-3xl sm:text-4xl font-black tracking-tighter">{widgets.workHoursToday?.toFixed(1) || 0}<span className="text-base font-medium opacity-60 ml-1">h</span></p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Attendance</p>
                                <p className="text-3xl sm:text-4xl font-black tracking-tighter">{widgets.attendanceRate}<span className="text-base font-medium opacity-60 ml-1">%</span></p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Total Month</p>
                                <p className="text-3xl sm:text-4xl font-black tracking-tighter">{widgets.totalWorkHours?.toFixed(0) || 0}<span className="text-base font-medium opacity-60 ml-1">h</span></p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Late Frequency</p>
                                <p className="text-3xl sm:text-4xl font-black tracking-tighter">{widgets.lateCount}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Links */}
            <div className="flex gap-4 overflow-x-auto pb-6 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar">
                {[
                    { label: 'My Attendance', to: '/employee/attendance', icon: '⏰', color: 'primary' },
                    { label: 'Apply Leave', to: '/employee/leaves', icon: '📅', color: 'purple' },
                    { label: 'My Profile', to: '/employee/profile', icon: '👤', color: 'emerald' }
                ].map((link) => (
                    <Link
                        key={link.label}
                        to={link.to}
                        className="flex-1 min-w-[200px] px-8 py-5 bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 font-black text-slate-700 dark:text-slate-200 hover:shadow-xl hover:scale-[1.02] hover:border-primary/20 dark:hover:border-slate-600 transition-all flex items-center justify-center gap-4 group"
                    >
                        <span className="text-2xl group-hover:scale-125 transition-transform duration-300">{link.icon}</span>
                        <span className="text-sm sm:text-base tracking-tight">{link.label}</span>
                    </Link>
                ))}
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Remaining Leaves" value={widgets.totalLeaveBalance} color="indigo" icon="🏖️" subtitle="Days available" />
                <StatCard title="Late count" value={widgets.lateCount} color="yellow" icon="⏰" subtitle="This month" />
                <StatCard title="Work Hours" value={`${widgets.totalWorkHours?.toFixed(0) || 0}h`} color="green" icon="💼" subtitle="This month" />
                <StatCard title="Attendance Rate" value={`${widgets.attendanceRate}%`} color="blue" icon="📊" subtitle="This month" />
            </div>

            {/* Leave Balance List */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
                <div className="flex justify-between items-center mb-8">
                    <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Leave Balance Detail</h3>
                        <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">Employee quota overview</p>
                    </div>
                    <StatusBadge status="ACTIVE POLICY" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-4 md:gap-6">
                    {leaveBalance?.map((item) => (
                        <div key={item.type} className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-5 text-center border border-slate-50 dark:border-slate-700/50 hover:border-primary/20 dark:hover:border-primary/20 transition-all group overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 group-hover:text-primary transition-colors">{item.type}</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-1">{item.remaining}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-tighter">of {item.total} days</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Daily Performance" subtitle="Hours worked this month">
                    {charts.dailyAttendance?.length > 0 ? (
                        <ReactECharts option={attendOption} style={{ height: '250px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[250px] flex items-center justify-center text-slate-400 dark:text-slate-600 italic">No attendance data for this month</div>
                    )}
                </ChartCard>

                <ChartCard title="Leave Distribution" subtitle="Remaining balance share">
                    {leaveChartData.some(d => d.value > 0) ? (
                        <ReactECharts option={leaveOption} style={{ height: '250px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[250px] flex items-center justify-center text-slate-400 italic">No leave balance remaining</div>
                    )}
                </ChartCard>
            </div>

            {/* Bottom Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pending Requests */}
                <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Internal Requests</h3>
                            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Pending approval</p>
                        </div>
                        <Link to="/employee/leaves" className="px-4 py-2 bg-primary/10 rounded-xl text-[10px] font-black text-primary dark:text-primary-light uppercase tracking-widest hover:bg-primary/20 transition-colors border border-primary/10">Detailed View</Link>
                    </div>
                    <div className="space-y-4">
                        {pendingRequests?.length > 0 ? pendingRequests.map((req) => (
                            <div key={req._id} className="group flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-primary/20 transition-all">
                                <div className="space-y-1">
                                    <p className="font-black text-slate-900 dark:text-white text-base tracking-tight">{req.leaveType}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                                        {new Date(req.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} - {new Date(req.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                    </p>
                                </div>
                                <span className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-[10px] font-black uppercase rounded-xl tracking-[0.1em] border border-amber-100 dark:border-amber-800/30 group-hover:scale-105 transition-transform">
                                    Reviewing
                                </span>
                            </div>
                        )) : (
                            <div className="text-center py-16 bg-slate-50/50 dark:bg-slate-900/20 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700">
                                <div className="text-3xl mb-3 opacity-30">📋</div>
                                <p className="text-slate-400 dark:text-slate-500 text-sm font-black uppercase tracking-widest px-6">No pending requests record</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Upcoming Leaves */}
                <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Upcoming Schedule</h3>
                            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Next approved leaves</p>
                        </div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-xl shadow-green-500/50 animate-pulse"></div>
                    </div>
                    <div className="space-y-4">
                        {upcomingLeaves?.length > 0 ? upcomingLeaves.map((leave) => (
                            <div key={leave._id} className="group flex items-center justify-between p-5 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 hover:border-emerald-200 dark:hover:border-emerald-800/50 transition-all">
                                <div className="space-y-1">
                                    <p className="font-black text-emerald-900 dark:text-emerald-400 text-base tracking-tight">{leave.leaveType}</p>
                                    <p className="text-xs text-emerald-600/70 dark:text-emerald-500/70 font-bold uppercase tracking-wider">
                                        {new Date(leave.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} - {new Date(leave.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <span className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-[10px] font-black uppercase rounded-xl tracking-widest shadow-sm group-hover:scale-105 transition-transform">
                                        Approved
                                    </span>
                                    <p className="text-[10px] text-emerald-500 dark:text-emerald-600 font-black uppercase tracking-widest">{leave.totalDays} Days</p>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center py-16 bg-slate-50/50 dark:bg-slate-900/20 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700">
                                <div className="text-3xl mb-3 opacity-30">💼</div>
                                <p className="text-slate-400 dark:text-slate-500 text-sm font-black uppercase tracking-widest px-6">Work mode only! No upcoming leaves.</p>
                                <p className="text-[10px] text-slate-300 dark:text-slate-600 mt-2 font-black uppercase tracking-widest">Efficiency is key 🚀</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
