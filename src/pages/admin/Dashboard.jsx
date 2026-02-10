import { useState, useEffect, useContext } from 'react';
import ReactECharts from 'echarts-for-react';
import api from '../../services/api';
import { StatCardSkeleton, ChartCardSkeleton, ActivityFeedSkeleton } from '../../components/dashboard/Skeleton';
import StatCard from '../../components/dashboard/StatCard';
import ChartCard from '../../components/dashboard/ChartCard';
import ActivityFeed from '../../components/dashboard/ActivityFeed';
import QuickActions from '../../components/dashboard/QuickActions';
import { ThemeContext } from '../../context/ThemeContext';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/dashboard/admin');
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
                <div className="w-64 h-8 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-2"></div>
                <div className="w-48 h-4 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse mb-8"></div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-[2rem] animate-pulse"></div>
                    <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-[2rem] animate-pulse"></div>
                    <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-[2rem] animate-pulse"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {[1, 2, 3, 4, 5].map(i => <StatCardSkeleton key={i} />)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ChartCardSkeleton />
                    <ChartCardSkeleton />
                </div>
            </div>
        );
    }

    if (!data) return (
        <div className="p-8 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 m-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <p className="font-bold text-xl text-slate-900 dark:text-slate-100">Service Unavailable</p>
            <p className="mt-2 text-slate-400 dark:text-slate-500">Failed to load dashboard data. Please check your connection.</p>
            <button onClick={fetchDashboard} className="mt-4 px-6 py-2 bg-primary text-white rounded-full font-bold hover:opacity-90 transition-all">
                Retry
            </button>
        </div>
    );

    const { widgets, charts, recentActivity, kpis } = data;

    // --- Chart Options ---
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#6366f1';
    const textColor = isDark ? '#cbd5e1' : '#64748b'; // slate-300 : slate-500
    const gridColor = isDark ? '#334155' : '#e2e8f0'; // slate-700 : slate-200
    const tooltipBg = isDark ? '#1e293b' : '#fff';
    const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
    const tooltipText = isDark ? '#f1f5f9' : '#1e293b';

    // 1. Attendance Chart (Bar)
    const attendanceOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
            axisPointer: { type: 'shadow' }
        },
        legend: {
            data: ['Present', 'Absent'],
            bottom: 0,
            textStyle: { color: textColor },
            icon: 'circle'
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            top: '5%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: charts.monthlyAttendance?.map(item => MONTHS[item._id - 1]) || [],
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
                type: 'bar',
                data: charts.monthlyAttendance?.map(item => item.present) || [],
                itemStyle: { color: primaryColor, borderRadius: [4, 4, 0, 0] },
                barMaxWidth: 20
            },
            {
                name: 'Absent',
                type: 'bar',
                data: charts.monthlyAttendance?.map(item => item.absent) || [],
                itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
                barMaxWidth: 20
            }
        ]
    };

    // 2. Department Distribution (Pie)
    const deptData = charts.departmentDistribution?.map(item => ({
        name: item.name || 'Unknown',
        value: item.count
    })) || [];

    const deptOption = {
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
                name: 'Department',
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
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 14,
                        fontWeight: 'bold',
                        color: textColor
                    }
                },
                labelLine: { show: false },
                data: deptData
            }
        ]
    };

    // 3. Growth Chart (Line)
    const growthOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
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
            boundaryGap: false,
            data: charts.employeeGrowth?.map(item => MONTHS[item._id - 1]) || [],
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
                name: 'New Hires',
                type: 'line',
                smooth: true,
                lineStyle: { width: 4, color: primaryColor },
                itemStyle: { color: primaryColor, borderWidth: 2, borderColor: '#fff' },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: primaryColor + '60' }, // 60 = ~40% opacity
                            { offset: 1, color: primaryColor + '00' }
                        ]
                    }
                },
                data: charts.employeeGrowth?.map(item => item.count) || []
            }
        ]
    };

    const quickActions = [
        { label: 'Employees', to: '/admin/employees', icon: '👥', color: 'primary' },
        { label: 'Attendance', to: '/admin/attendance', icon: '⏰', color: 'primary' },
        { label: 'Leaves', to: '/admin/leaves', icon: '📅', color: 'primary' },
        { label: 'Departments', to: '/admin/departments', icon: '🏢', color: 'primary' }
    ];

    return (
        <div className="p-4 sm:p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Admin Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Executive overview and system control</p>
                </div>
                <div className="hidden lg:flex items-center gap-4 bg-white dark:bg-slate-900 px-5 py-2.5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 transition-all hover:shadow-md">
                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">System Health</span>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                        <span className="text-sm font-black text-green-600 dark:text-green-400">Stable</span>
                    </div>
                </div>
            </div>

            {/* KPI Row - Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-purple-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-primary/20 group">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-700"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-3">Attendance Rate</p>
                    <p className="text-5xl sm:text-6xl font-black">{kpis.attendanceRate}%</p>
                    <p className="text-sm font-medium opacity-80 mt-3 flex items-center gap-2">
                        <span className="w-5 h-[2px] bg-white/40"></span>
                        Today's presence
                    </p>
                </div>
                <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-emerald-500/20 group">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-700"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-3">Leave Rate</p>
                    <p className="text-5xl sm:text-6xl font-black">{kpis.leaveRate}%</p>
                    <p className="text-sm font-medium opacity-80 mt-3 flex items-center gap-2">
                        <span className="w-5 h-[2px] bg-white/40"></span>
                        On leave today
                    </p>
                </div>
                <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-red-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-orange-500/20 group sm:col-span-2 lg:col-span-1">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-700"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-3">Pending Actions</p>
                    <p className="text-5xl sm:text-6xl font-black">{kpis.pendingActions}</p>
                    <p className="text-sm font-medium opacity-80 mt-3 flex items-center gap-2">
                        <span className="w-5 h-[2px] bg-white/40"></span>
                        Requires attention
                    </p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatCard title="Total Employees" value={widgets.totalEmployees} color="slate" icon="👥" />
                <StatCard title="Departments" value={widgets.departmentCount} color="blue" icon="🏢" />
                <StatCard title="Designations" value={widgets.designationCount} color="purple" icon="📋" />
                <StatCard title="Present Today" value={widgets.presentToday} color="green" icon="✅" />
                <StatCard title="On Leave" value={widgets.onLeaveToday} color="yellow" icon="🏖️" />
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Absent Today" value={widgets.absentToday} color="red" icon="❌" />
                <StatCard title="Late Today" value={widgets.lateToday} color="yellow" icon="⏰" />
                <StatCard title="Pending Leaves" value={widgets.pendingLeaves} color="blue" icon="📝" />
                <StatCard title="Pending Corrections" value={widgets.pendingCorrections} color="purple" icon="✏️" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <ChartCard title="Monthly Attendance Trend" subtitle="Present vs Absent this year">
                    {charts.monthlyAttendance?.length > 0 ? (
                        <ReactECharts option={attendanceOption} style={{ height: '320px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[320px] flex items-center justify-center text-slate-400 italic font-medium">No historical data available</div>
                    )}
                </ChartCard>

                <ChartCard title="Department Distribution" subtitle="Employees by department">
                    {charts.departmentDistribution?.length > 0 ? (
                        <ReactECharts option={deptOption} style={{ height: '320px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[320px] flex items-center justify-center text-slate-400 italic font-medium">No department data found</div>
                    )}
                </ChartCard>

                {/* Growth Chart */}
                <ChartCard title="Employee Growth" subtitle="New hires in the last 6 months">
                    {charts.employeeGrowth?.length > 0 ? (
                        <ReactECharts option={growthOption} style={{ height: '320px', width: '100%' }} opts={{ renderer: 'svg' }} />
                    ) : (
                        <div className="h-[320px] flex items-center justify-center text-slate-400 italic font-medium">No growth data available</div>
                    )}
                </ChartCard>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <ActivityFeed activities={recentActivity} maxItems={8} />
                </div>
                <div className="h-full">
                    <QuickActions actions={quickActions} />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
