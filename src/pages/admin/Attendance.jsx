import { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import { Shield, Lock, Unlock, BarChart, Calendar, Settings, X, Save, MapPin, Check, XCircle, Info } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ReactECharts from 'echarts-for-react';
import { ThemeContext } from '../../context/ThemeContext';

const AdminAttendance = () => {
    const [stats, setStats] = useState({ punctuality: 94.2, locked: 0, total: 0, pending: 0 });
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });
    const { theme } = useContext(ThemeContext);
    const isDark = theme.themeMode === 'dark';

    // Feature Modals
    const [showRules, setShowRules] = useState(false);
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [showCorrections, setShowCorrections] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);

    // Global Rules State
    const [rules, setRules] = useState({ shiftStart: '09:30', gracePeriod: 15, latePenalty: true });

    // Chart Data State
    const [chartData, setChartData] = useState({
        labels: [],
        onTime: [],
        late: [],
        absent: []
    });

    useEffect(() => {
        const fetchGlobalData = async () => {
            try {
                // Fetch Last 7 Days for Analytics
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 6);

                const res = await api.get(`/attendance/all?startDate=${start.toISOString()}&endDate=${end.toISOString()}`);

                if (res.success) {
                    setAttendance(res.data);

                    // Stats
                    const lockedCount = res.data.filter(r => r.isLocked).length;
                    const pendingCount = res.data.filter(r => r.correctionRequest?.status === 'Pending').length;

                    // Punctuality (Mock calc for now based on data)
                    const total = res.data.length;
                    const onTime = res.data.filter(r => r.status === 'Present').length;
                    const punctuality = total ? ((onTime / total) * 100).toFixed(1) : 100;

                    setStats({
                        punctuality,
                        locked: lockedCount,
                        total,
                        pending: pendingCount
                    });

                    // Process Chart Data
                    processChartData(res.data, start);
                }
            } catch (err) {
                console.error("Fetch Error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchGlobalData();
    }, []);

    const processChartData = (data, startDate) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const labels = [];
        const onTimeData = [];
        const lateData = [];
        const absentData = [];

        // Initialize last 7 days buckets
        for (let i = 0; i < 7; i++) {
            const d = new Date(startDate);
            d.setDate(d.getDate() + i);
            labels.push(days[d.getDay()]);

            // Filter for this day
            const daily = data.filter(r => new Date(r.date).getDate() === d.getDate());

            onTimeData.push(daily.filter(r => r.status === 'Present').length);
            lateData.push(daily.filter(r => r.status === 'Late').length);
            absentData.push(daily.filter(r => r.status === 'Absent').length);
        }

        setChartData({
            labels,
            onTime: onTimeData,
            late: lateData,
            absent: absentData
        });
    };

    const handleLockToggle = async (id, currentStatus) => {
        if (!id) return;
        try {
            if (currentStatus) return; // Already locked
            const res = await api.patch(`/attendance/${id}/lock`);
            if (res.success) {
                // Optimistic Update
                const updated = attendance.map(r => r._id === id ? { ...r, isLocked: true } : r);
                setAttendance(updated);
                // Update stats
                setStats(prev => ({ ...prev, locked: prev.locked + 1 }));
                toast.success('Record locked for payroll');
            }
        } catch (err) {
            console.error("Lock Error", err);
            toast.error(err.response?.data?.message || 'Locking failed');
        }
    };

    const handleCorrection = (id, status) => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Attendance Correction',
            message: `Please provide a reason for marking this record as ${status}.`,
            showInput: true,
            inputPlaceholder: 'Enter correction notes...',
            confirmText: 'Approve Correction',
            onConfirm: (notes) => {
                if (!notes) {
                    toast.error('Notes are required for corrections');
                    return;
                }
                executeCorrection(id, status, notes);
            }
        });
    };

    const executeCorrection = async (id, status, notes) => {
        try {
            const res = await api.patch(`/attendance/correction/${id}/approve`, {
                status,
                adminNotes: notes
            });

            if (res.success) {
                // Update local state
                setAttendance(prev => prev.map(r => r._id === id ? res.data : r));
                // Update stats
                setStats(prev => ({ ...prev, pending: prev.pending - 1 }));
                toast.success(`Correction ${status.toLowerCase()}ed`);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Processing failed');
        }
    };

    const handleGlobalLock = () => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Finalize Monthly Attendance',
            message: `Are you sure you want to finalize and lock ALL attendance for ${new Date(0, month - 1).toLocaleString('default', { month: 'long' })} ${year}? This action is required to enable payroll generation for this cycle.`,
            onConfirm: executeGlobalLock
        });
    };

    const executeGlobalLock = async () => {
        try {
            const res = await api.post('/attendance/lock-month', { month, year });
            if (res.success) {
                toast.success('Monthly attendance finalized');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Finalization failed');
        }
    };

    // --- ECharts Options ---
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#6366f1';
    const textColor = isDark ? '#cbd5e1' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const tooltipBg = isDark ? '#1e293b' : '#fff';
    const tooltipBorder = isDark ? '#334155' : '#e2e8f0';
    const tooltipText = isDark ? '#f1f5f9' : '#1e293b';

    const chartOption = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: tooltipBg,
            borderColor: tooltipBorder,
            textStyle: { color: tooltipText },
            axisPointer: { type: 'shadow' }
        },
        legend: {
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
            data: chartData.labels,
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
                name: 'On-Time',
                type: 'bar',
                stack: 'total',
                itemStyle: { color: '#10b981', borderRadius: [0, 0, 0, 0] }, // emerald-500
                data: chartData.onTime,
                barMaxWidth: 30
            },
            {
                name: 'Late',
                type: 'bar',
                stack: 'total',
                itemStyle: { color: '#f59e0b', borderRadius: [0, 0, 0, 0] }, // amber-500
                data: chartData.late,
                barMaxWidth: 30
            },
            {
                name: 'Absent',
                type: 'bar',
                stack: 'total',
                itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] }, // red-500 shows radius on top
                data: chartData.absent,
                barMaxWidth: 30
            }
        ]
    };


    if (loading) return <LoadingSpinner message="Loading Control Center..." />;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen relative transition-colors duration-300">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <div className="flex items-center gap-2 mb-1 text-primary">
                        <Shield size={20} className="fill-primary/10" />
                        <span className="font-bold text-sm tracking-widest uppercase">Attendance Control Center</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Global settings and payroll locking</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowRules(true)}
                        className="px-5 py-2.5 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2"
                    >
                        <Settings size={16} /> Global Rules
                    </button>
                    <button
                        onClick={() => setShowAnalytics(true)}
                        className="px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all flex items-center gap-2"
                    >
                        <BarChart size={16} /> Deep Analytics
                    </button>

                    <div className="flex gap-2 bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <select
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                            className="bg-transparent border-none text-xs font-bold text-slate-700 dark:text-slate-300 focus:ring-0 cursor-pointer"
                        >
                            {Array.from({ length: 12 }, (_, i) => (
                                <option key={i + 1} value={i + 1} className="dark:bg-slate-800">{new Date(0, i).toLocaleString('default', { month: 'short' })}</option>
                            ))}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                            className="bg-transparent border-none text-xs font-bold text-slate-700 dark:text-slate-300 focus:ring-0 cursor-pointer border-l border-slate-200 dark:border-slate-700 pl-2"
                        >
                            {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y} className="dark:bg-slate-800">{y}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={handleGlobalLock}
                        className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-200 dark:shadow-emerald-900/20 hover:bg-emerald-700 transition-all flex items-center gap-2"
                    >
                        <Lock size={16} /> Finalize Month
                    </button>
                </div>
            </div>

            {/* Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wide">+12% vs last month</span>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Company Punctuality</p>
                        <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{stats.punctuality}%</h2>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm text-center relative">
                    <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 font-black text-lg">
                        {stats.locked}<span className="text-slate-300 dark:text-slate-600 text-xs mx-0.5">/</span>{stats.total}
                    </div>
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Locked Records</p>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500">Ready for current payroll cycle</p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm relative">
                    <div className="p-3 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl w-fit mb-6">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Pending Corrections</p>
                        <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">{stats.pending}</h2>
                    </div>
                    {stats.pending > 0 && (
                        <button
                            onClick={() => setShowCorrections(!showCorrections)}
                            className="absolute bottom-6 right-6 text-[10px] font-black uppercase text-primary hover:opacity-80 tracking-widest"
                        >
                            {showCorrections ? 'Hide Details' : 'View Requests →'}
                        </button>
                    )}
                </div>
            </div>

            {/* Correction Requests Section */}
            {showCorrections && stats.pending > 0 && (
                <div className="bg-primary/5 rounded-[2rem] p-8 border border-primary/10 animate-in slide-in-from-top-4 duration-300 transition-colors">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-primary text-white rounded-lg"><Info size={20} /></div>
                        <h3 className="font-black text-primary text-lg uppercase tracking-tight">Pending Correction Requests</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {attendance.filter(r => r.correctionRequest?.status === 'Pending').map(record => (
                            <div key={record._id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-primary/10 flex flex-col gap-4 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                                            {record.userId?.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-200">{record.userId?.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">{new Date(record.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleCorrection(record._id, 'Approved')}
                                            className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"
                                            title="Approve"
                                        >
                                            <Check size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleCorrection(record._id, 'Rejected')}
                                            className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-600 hover:text-white transition-all"
                                            title="Reject"
                                        >
                                            <XCircle size={18} />
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400">
                                    "{record.correctionRequest.reason}"
                                </div>
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest px-1">
                                    <span>Requested In: <span className="text-primary">{record.correctionRequest.requestedCheckIn ? new Date(record.correctionRequest.requestedCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</span></span>
                                    <span>Requested Out: <span className="text-primary">{record.correctionRequest.requestedCheckOut ? new Date(record.correctionRequest.requestedCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</span></span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Global Override Table */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-slate-800 dark:text-slate-100 text-lg">Global Override & Lock</h3>
                    <div className="text-xs font-bold text-slate-400 dark:text-slate-500 flex items-center gap-2">
                        <UserCheck size={14} /> {attendance.length} Logs today
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                                <th className="pb-4 pl-4">Employee</th>
                                <th className="pb-4">Log Info</th>
                                <th className="pb-4">Payroll Status</th>
                                <th className="pb-4 text-right pr-6">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {attendance.map((record) => (
                                <tr key={record._id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                                    <td className="py-6 pl-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center font-bold text-xs uppercase">
                                                {record.userId?.name?.substring(0, 2)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 dark:text-slate-200">{record.userId?.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Role: {record.userId?.role}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 text-slate-700 dark:text-slate-300">
                                        <div className="flex gap-8">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Check In</p>
                                                <p className="font-bold text-slate-700 dark:text-slate-300 text-xs text-emerald-600 dark:text-emerald-400">
                                                    {record.checkIn?.time ? new Date(record.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Check Out</p>
                                                <p className="font-bold text-slate-700 dark:text-slate-300 text-xs text-rose-500 dark:text-rose-400">
                                                    {record.checkOut?.time ? new Date(record.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Location</p>
                                                <div className="flex flex-col gap-1 max-w-[150px]">
                                                    {record.checkIn?.location ? (
                                                        <div
                                                            onClick={record.checkIn.location.lat && record.checkIn.location.lng ? () => setSelectedLocation({
                                                                lat: record.checkIn.location.lat,
                                                                lng: record.checkIn.location.lng,
                                                                address: record.checkIn.location.address || "Address not available"
                                                            }) : undefined}
                                                            className={`flex items-start gap-1 group/loc ${record.checkIn.location.lat ? 'cursor-pointer hover:bg-slate-100 p-1 -ml-1 rounded-md transition-all' : ''}`}
                                                        >
                                                            <MapPin size={10} className="text-emerald-500 mt-0.5 shrink-0" />
                                                            <span className={`text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 group-hover/loc:line-clamp-none transition-all ${record.checkIn.location.lat ? 'group-hover/loc:text-primary dark:group-hover/loc:text-primary font-medium' : ''}`} title={`Check-in: ${record.checkIn.location.address || 'GPS Coordinates Only'}`}>
                                                                IN: {record.checkIn.location.address || `${record.checkIn.location.lat.toFixed(4)}, ${record.checkIn.location.lng.toFixed(4)}`}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-300 dark:text-slate-600 pl-3 italic">No Check-in Loc</span>
                                                    )}

                                                    {record.checkOut?.location ? (
                                                        <div
                                                            onClick={record.checkOut.location.lat && record.checkOut.location.lng ? () => setSelectedLocation({
                                                                lat: record.checkOut.location.lat,
                                                                lng: record.checkOut.location.lng,
                                                                address: record.checkOut.location.address || "Address not available"
                                                            }) : undefined}
                                                            className={`flex items-start gap-1 group/loc mt-1 ${record.checkOut.location.lat ? 'cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 p-1 -ml-1 rounded-md transition-all' : ''}`}
                                                        >
                                                            <MapPin size={10} className="text-rose-500 mt-0.5 shrink-0" />
                                                            <span className={`text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 group-hover/loc:line-clamp-none transition-all ${record.checkOut.location.lat ? 'group-hover/loc:text-rose-600 dark:group-hover/loc:text-rose-400 font-medium' : ''}`} title={`Check-out: ${record.checkOut.location.address || 'GPS Coordinates Only'}`}>
                                                                OUT: {record.checkOut.location.address || `${record.checkOut.location.lat.toFixed(4)}, ${record.checkOut.location.lng.toFixed(4)}`}
                                                            </span>
                                                        </div>
                                                    ) : record.checkOut?.time && (
                                                        <span className="text-[10px] text-slate-300 dark:text-slate-600 pl-3 italic">No Check-out Loc</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-1">Duration</p>
                                                <p className="font-bold text-slate-700 dark:text-slate-300">{record.workDuration ? (record.workDuration / 60).toFixed(1) + 'h' : '-'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6">
                                        {record.isLocked ? (
                                            <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-800/50">
                                                <Lock size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-wider">Immutable</span>
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-lg border border-amber-100 dark:border-amber-800/50">
                                                <Unlock size={12} />
                                                <span className="text-[10px] font-black uppercase tracking-wider">Active</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="py-6 text-right pr-6">
                                        {record.isLocked ? (
                                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Unlocked (Protected)</span>
                                        ) : (
                                            <button
                                                onClick={() => handleLockToggle(record._id, record.isLocked)}
                                                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-black transition-colors"
                                            >
                                                Lock Record
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Global Rules Modal */}
            {showRules && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] w-full max-w-md p-8 shadow-2xl relative transition-colors">
                        <button onClick={() => setShowRules(false)} className="absolute top-6 right-6 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300">
                            <X size={24} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-primary/10 text-primary rounded-xl"><Settings size={24} /></div>
                            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Global Configuration</h3>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Shift Start Time</label>
                                <input
                                    type="time"
                                    value={rules.shiftStart}
                                    onChange={(e) => setRules({ ...rules, shiftStart: e.target.value })}
                                    className="w-full bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 focus:outline-primary transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Grace Period (Minutes)</label>
                                <input
                                    type="number"
                                    value={rules.gracePeriod}
                                    onChange={(e) => setRules({ ...rules, gracePeriod: parseInt(e.target.value) })}
                                    className="w-full bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary/50 focus:outline-none transition-colors"
                                />
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700 transition-colors">
                                <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Auto-Calculate Late Penalty</span>
                                <input
                                    type="checkbox"
                                    checked={rules.latePenalty}
                                    onChange={(e) => setRules({ ...rules, latePenalty: e.target.checked })}
                                    className="h-5 w-5 text-primary rounded focus:ring-primary transition-colors"
                                />
                            </div>

                            <button onClick={() => setShowRules(false)} className="w-full py-4 bg-slate-900 dark:bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-black dark:hover:opacity-90 transition-all flex items-center justify-center gap-2">
                                <Save size={18} /> Save Configurations
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Deep Analytics Modal */}
            {showAnalytics && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] w-full max-w-4xl p-8 shadow-2xl relative transition-colors">
                        <button onClick={() => setShowAnalytics(false)} className="absolute top-6 right-6 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300">
                            <X size={24} />
                        </button>

                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl"><BarChart size={24} /></div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Deep Workforce Analytics</h3>
                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Real-time performance metrics</p>
                            </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 h-[400px] w-full transition-colors">
                            <ReactECharts option={chartOption} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} />
                        </div>
                    </div>
                </div>
            )}

            {/* Map View Modal */}
            {selectedLocation && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in zoom-in-95" onClick={() => setSelectedLocation(null)}>
                    <div className="bg-white rounded-[2rem] w-full max-w-3xl p-0 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
                        {/* Header */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-white/80 dark:bg-slate-800/80 backdrop-blur-md absolute top-0 left-0 right-0 z-10 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                                    <MapPin size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 dark:text-slate-100 text-lg">Location Verification</h3>
                                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{selectedLocation.address || 'Unknown Location'}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedLocation(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500 transition-colors rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Map Container */}
                        <div className="w-full h-[500px] bg-slate-50 dark:bg-slate-900 relative">
                            <iframe
                                title="Location Map"
                                width="100%"
                                height="100%"
                                frameBorder="0"
                                scrolling="no"
                                marginHeight="0"
                                marginWidth="0"
                                src={`https://maps.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lng}&z=15&output=embed`}
                                className="w-full h-full dark:invert-[0.85] dark:hue-rotate-180"
                            ></iframe>

                            {/* Overlay Controls */}
                            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end pointer-events-none">
                                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur p-4 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700 pointer-events-auto transition-colors">
                                    <div className="flex gap-4 text-xs font-bold text-slate-600 dark:text-slate-300">
                                        <div>
                                            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Latitude</span>
                                            {selectedLocation.lat.toFixed(6)}
                                        </div>
                                        <div className="w-px bg-slate-200 dark:bg-slate-700"></div>
                                        <div>
                                            <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Longitude</span>
                                            {selectedLocation.lng.toFixed(6)}
                                        </div>
                                    </div>
                                </div>

                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${selectedLocation.lat},${selectedLocation.lng}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 pointer-events-auto"
                                >
                                    Open in Google Maps <MapPin size={16} />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={modalConfig.onConfirm}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />
        </div>
    );
};

const UserCheck = ({ size, className }) => (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>
);

export default AdminAttendance;
