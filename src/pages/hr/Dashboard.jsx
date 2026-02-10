import { useState, useEffect, useContext } from 'react';
import ReactECharts from 'echarts-for-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatCardSkeleton, ChartCardSkeleton } from '../../components/dashboard/Skeleton';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import { ThemeContext } from '../../context/ThemeContext';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const HRDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/dashboard/hr');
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
            <div className="p-4 sm:p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
                <div className="w-64 h-8 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-[2rem] animate-pulse"></div>
                    <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-[2rem] animate-pulse"></div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => <StatCardSkeleton key={i} />)}
                </div>
                <ChartCardSkeleton />
            </div>
        );
    }

    if (!data) return (
        <div className="p-8 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 m-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <p className="font-bold text-xl text-slate-900 dark:text-slate-100">Service Unavailable</p>
            <p className="mt-2 text-slate-400">Failed to load dashboard data. Please check your connection.</p>
            <button onClick={fetchDashboard} className="mt-4 px-6 py-2 bg-primary-600 text-white rounded-full font-bold hover:bg-primary-700 transition-colors">
                Retry
            </button>
        </div>
    );

    const { widgets, charts, pendingRequests, kpis, scope } = data;

    // --- Chart Options ---
    const textColor = isDark ? '#cbd5e1' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const tooltipBg = isDark ? '#1e293b' : '#fff';
    const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
    const tooltipText = isDark ? '#f1f5f9' : '#1e293b';

    // 1. Weekly Attendance (Area Stacked)
    const weeklyOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
            axisPointer: { type: 'cross' }
        },
        legend: {
            data: ['Present', 'Late'],
            bottom: 0,
            textStyle: { color: textColor },
            icon: 'circle'
        },
        grid: {
            left: '3%',
            right: 20,
            bottom: 30, // Make room for legend
            top: 20,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: charts.weeklyAttendance?.map(item => DAYS[item._id - 1] || 'Day') || [],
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
                name: 'Present',
                type: 'line',
                data: charts.weeklyAttendance?.map(item => item.present) || [],
                smooth: true,
                lineStyle: { width: 0 },
                showSymbol: false,
                areaStyle: { opacity: 0.8, color: '#22c55e' }, // green-500
                itemStyle: { color: '#22c55e' }
            },
            {
                name: 'Late',
                type: 'line',
                data: charts.weeklyAttendance?.map(item => item.late) || [],
                smooth: true,
                lineStyle: { width: 0 },
                showSymbol: false,
                areaStyle: { opacity: 0.8, color: '#f59e0b' }, // amber-500
                itemStyle: { color: '#f59e0b' }
            }
        ]
    };

    // 2. Leave Utilization (Pie)
    const leaveData = charts.leaveUtilization?.map(item => ({
        name: item._id,
        value: item.totalDays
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
                name: 'Leave Type',
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: isDark ? '#1e293b' : '#fff',
                    borderWidth: 2
                },
                label: {
                    show: true,
                    position: 'outside',
                    formatter: '{b}: {c}d',
                    color: textColor
                },
                labelLine: { show: true },
                data: leaveData
            }
        ]
    };

    return (
        <div className="p-4 sm:p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">HR Dashboard</h1>
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-full tracking-widest">
                            {scope === 'Global' ? 'Full Access' : `${scope} Dept`}
                        </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Operational overview and team management</p>
                </div>
                <div className="flex items-center gap-4">
                    <Link
                        to="/hr/leaves"
                        className="w-full sm:w-auto text-center px-6 py-3 bg-primary text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                    >
                        Review Leaves
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-primary to-primary/80 rounded-[2rem] p-6 text-white shadow-lg shadow-primary/20 transition-all">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-75 mb-2">Attendance Rate</p>
                    <p className="text-4xl sm:text-5xl font-black">{kpis.attendanceRate}%</p>
                    <p className="text-sm opacity-75 mt-2">Today's workforce presence</p>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-[2rem] p-6 text-white shadow-lg shadow-orange-100">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-75 mb-2">Pending Actions</p>
                    <p className="text-4xl sm:text-5xl font-black">{kpis.pendingActions}</p>
                    <p className="text-sm opacity-75 mt-2">Leaves + Corrections awaiting review</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
                <StatCard title="Total" value={widgets.totalEmployees} color="slate" icon="👥" />
                <StatCard title="Present" value={widgets.presentToday} color="green" icon="✅" />
                <StatCard title="Absent" value={widgets.absentToday} color="red" icon="❌" />
                <StatCard title="Late" value={widgets.lateToday} color="yellow" icon="⏰" />
                <StatCard title="On Leave" value={widgets.onLeaveToday} color="blue" icon="🏖️" />
                <StatCard title="Pending Leaves" value={widgets.pendingLeaves} color="purple" icon="📝" />
                <StatCard title="Corrections" value={widgets.pendingCorrections} color="indigo" icon="✏️" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Weekly Attendance Trend" subtitle="Last 7 days performance">
                    {charts.weeklyAttendance?.length > 0 ? (
                        <ReactECharts option={weeklyOption} style={{ height: '280px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[280px] flex items-center justify-center text-slate-400 italic">No historical data available</div>
                    )}
                </ChartCard>

                <ChartCard title="Leave Utilization" subtitle="By leave type (approved)">
                    {charts.leaveUtilization?.length > 0 ? (
                        <ReactECharts option={leaveOption} style={{ height: '280px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[280px] flex items-center justify-center text-slate-400 italic">No leave data found</div>
                    )}
                </ChartCard>
            </div>

            {/* Pending Requests Panel */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">Pending Leave Requests</h3>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Awaiting your approval</p>
                    </div>
                    <Link to="/hr/leaves" className="text-sm font-bold text-primary hover:underline">
                        View All →
                    </Link>
                </div>
                <div className="space-y-3">
                    {pendingRequests?.length > 0 ? pendingRequests.map((request) => (
                        <div key={request._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl gap-4 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                                    {request.userId?.name?.charAt(0) || '?'}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-slate-100">{request.userId?.name || 'Unknown'}</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1">
                                        {request.leaveType} • {new Date(request.startDate).toLocaleDateString('en-GB')} - {new Date(request.endDate).toLocaleDateString('en-GB')}
                                    </p>
                                </div>
                            </div>
                            <span className="self-start sm:self-center px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-[10px] font-bold uppercase rounded-lg whitespace-nowrap">
                                {request.totalDays} days
                            </span>
                        </div>
                    )) : (
                        <p className="text-center text-slate-400 dark:text-slate-500 py-8 italic font-medium">No pending requests found</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HRDashboard;
