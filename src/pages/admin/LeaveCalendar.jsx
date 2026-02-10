import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    Filter,
    Calendar as CalendarIcon,
    List,
    Plus,
    Info,
    X,
    Cake,
    Flag,
    RefreshCcw,
    Download,
    Settings
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getLeaveCalendar, syncPublicHolidays } from '../../services/leave.service';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const FESTIVAL_ICONS = {
    // Religious / Major Festivals
    'Eid': '🌙',
    'Ramadan': '☪️',
    'Diwali': '🪔',
    'Deepavali': '🪔',
    'Holi': '🎨',
    'Christmas': '🎄',
    'Easter': '🥚',
    'Guru Nanak': '☬',
    'Ganesh': '🐘',
    'Durga Puja': '🔱',
    'Navaratri': '🔱',
    'Dussehra': '🏹',
    'Raksha Bandhan': '🛡️',
    'Janmashtami': '🏺',
    'Mahashivratri': '🧘',
    'Buddha Purnima': '☸️',
    'Muharram': '🏴',
    'Maha Shivaratri': '🧘',

    // National Days
    'Republic Day': '🇮🇳',
    'Independence Day': '🇮🇳',
    'Gandhi Jayanti': '👓',

    // Others
    'New Year': '🎉',
    'May Day': '🛠️',
    'Labour Day': '🛠️',
    'Bakrid': '🐑',
    'Good Friday': '✝️'
};

const getFestivalIcon = (name) => {
    if (!name) return null;
    const match = Object.entries(FESTIVAL_ICONS).find(([key]) => name.toLowerCase().includes(key.toLowerCase()));
    return match ? match[1] : '🚩';
};

const LeaveCalendar = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState('month');
    const [loading, setLoading] = useState(true);
    const [rawDetails, setRawDetails] = useState({ leaves: [], holidays: [], birthdays: [] });
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [syncing, setSyncing] = useState(false);

    const handleSyncHolidays = async () => {
        setSyncing(true);
        try {
            await syncPublicHolidays(currentDate.getFullYear());
            toast.success("Holidays synced successfully");
            fetchCalendarData();
        } catch (error) {
            toast.error("Failed to sync holidays");
        } finally {
            setSyncing(false);
        }
    };

    // Derived data filtered by role
    const data = {
        ...rawDetails,
        leaves: user?.role === 'admin' || user?.role === 'hr'
            ? rawDetails.leaves
            : rawDetails.leaves.filter(l => l.userId._id === user?._id || l.userId === user?._id)
    };
    const [filters, setFilters] = useState({
        department: '',
        leaveType: '',
        status: ''
    });

    useEffect(() => {
        fetchCalendarData();
        fetchDepartments();
    }, [currentDate]);

    const fetchCalendarData = async () => {
        setLoading(true);
        try {
            const res = await getLeaveCalendar(currentDate.getMonth() + 1, currentDate.getFullYear());
            if (res) {
                setRawDetails(res);
            }
        } catch (error) {
            toast.error("Failed to fetch calendar data");
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await api.get('/departments');
            if (res && res.data) {
                setDepartments(res.data);
            }
        } catch (error) { }
    };

    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    const setToday = () => setCurrentDate(new Date());

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const exportToCSV = () => {
        if (data.leaves.length === 0) {
            toast.error('No leave data to export for this month');
            return;
        }

        const headers = ['Employee', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Status', 'Reason'];
        const csvRows = data.leaves.map(l => [
            l.userId?.name || 'Unknown',
            l.leaveType,
            new Date(l.startDate).toLocaleDateString(),
            new Date(l.endDate).toLocaleDateString(),
            l.totalDays,
            l.status,
            l.reason?.replace(/,/g, ' ') || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...csvRows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Leave_Report_${new Date().toLocaleDateString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Report exported successfully');
    };

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const days = [];

        // Padding for previous month
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`pad-${i}`} className="h-32 bg-slate-50/50 dark:bg-slate-900/20" />);
        }

        // Days of current month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

            // Filter data for this day
            const dayLeaves = data.leaves.filter(l => {
                const start = new Date(l.startDate);
                const end = new Date(l.endDate);
                const current = new Date(year, month, day);
                return current >= start && current <= end;
            }).filter(l => {
                if (filters.department && l.employeeId?.department?._id !== filters.department) return false;
                if (filters.status && l.status !== filters.status) return false;
                if (filters.leaveType && l.leaveType !== filters.leaveType) return false;
                return true;
            });

            const dayHolidays = (data?.holidays || []).filter(h => new Date(h.date).getDate() === day);
            const dayBirthdays = (data?.birthdays || []).filter(b => b.day === day);

            days.push(
                <div key={day} className={`h-32 p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 relative ${isToday ? 'bg-primary/10' : 'bg-white dark:bg-slate-900'}`}>
                    <span className={`text-sm font-black ${isToday ? 'bg-primary text-white w-8 h-8 flex items-center justify-center rounded-full shadow-lg shadow-primary/30' : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'}`}>
                        {day}
                    </span>

                    <div className="mt-1 space-y-1 max-h-[85px] overflow-y-auto scrollbar-hide">
                        {/* Holidays */}
                        {(dayHolidays || []).map(h => (
                            <div key={h._id} className="group relative">
                                <div className="text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-1.5 py-0.5 rounded flex items-center gap-1 border border-orange-200 dark:border-orange-800 transition-all hover:scale-105 cursor-help">
                                    <span className="text-sm scale-110 mb-0.5">{getFestivalIcon(h.name)}</span>
                                    <span className="truncate">{h.name}</span>
                                </div>
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                                    <div className="bg-slate-800 text-white text-[10px] py-1 px-2 rounded shadow-xl whitespace-nowrap">
                                        {h.name}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Birthdays */}
                        {(dayBirthdays || []).map(b => (
                            <div key={b.employeeId} className="text-[10px] bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded flex items-center gap-1 border border-pink-200 dark:border-pink-800">
                                <Cake size={10} /> {b.name}'s B'day
                            </div>
                        ))}

                        {/* Leaves */}
                        {(dayLeaves || []).map(l => (
                            <button
                                key={l._id}
                                onClick={() => setSelectedLeave(l)}
                                className={`w-full text-left text-[10px] px-2 py-1 rounded truncate transition-transform hover:scale-[1.02] border ${l.status === 'Approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' :
                                    l.status === 'Pending' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' :
                                        l.status === 'Rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' :
                                            'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                                    }`}
                            >
                                {l.userId?.name || 'Unknown'}
                            </button>
                        ))}
                    </div>
                </div>
            );
        }

        return days;
    };

    const renderListView = () => {
        const events = [];
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Collect all events
        data.leaves.forEach(l => {
            const start = new Date(l.startDate);
            const end = new Date(l.endDate);
            if ((start.getMonth() === month && start.getFullYear() === year) ||
                (end.getMonth() === month && end.getFullYear() === year)) {
                if (!filters.department || l.employeeId?.department?._id === filters.department) {
                    if (!filters.status || l.status === filters.status) {
                        if (!filters.leaveType || l.leaveType === filters.leaveType) {
                            events.push({ type: 'leave', date: start, data: l });
                        }
                    }
                }
            }
        });

        data.holidays.forEach(h => {
            const hDate = new Date(h.date);
            if (hDate.getMonth() === month && hDate.getFullYear() === year) {
                events.push({ type: 'holiday', date: hDate, data: h });
            }
        });

        data.birthdays.forEach(b => {
            events.push({ type: 'birthday', date: new Date(year, month, b.day), data: b });
        });

        events.sort((a, b) => a.date - b.date);

        if (events.length === 0) {
            return (
                <div className="p-20 text-center">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CalendarIcon className="text-slate-400" size={32} />
                    </div>
                    <h3 className="text-lg font-black text-slate-800 dark:text-white">No entries found</h3>
                    <p className="text-slate-500 text-sm">No leaves, holidays or birthdays for this month.</p>
                </div>
            );
        }

        return (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {events.map((event, idx) => (
                    <div key={idx} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black ${event.type === 'holiday' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                                event.type === 'birthday' ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400' :
                                    'bg-primary/10 text-primary dark:text-primary-light'
                                }`}>
                                <span className="text-[10px] uppercase">{event.date.toLocaleString('default', { month: 'short' })}</span>
                                <span className="text-lg leading-none">{event.date.getDate()}</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                                    {event.type === 'leave' && (event.data.userId?.name || 'Unknown')}
                                    {event.type === 'holiday' && event.data.name}
                                    {event.type === 'birthday' && `${event.data.name}'s Birthday`}
                                    {event.type === 'holiday' && <span className="text-xl">{getFestivalIcon(event.data.name)}</span>}
                                    {event.type === 'birthday' && <Cake size={14} className="text-pink-500" />}
                                </h4>
                                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                    {event.type === 'leave' && (
                                        <>
                                            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">{event.data.leaveType}</span>
                                            <span>•</span>
                                            <span>{event.data.totalDays} Days</span>
                                        </>
                                    )}
                                    {event.type === 'holiday' && <span className="uppercase tracking-wider">{event.data.type} Holiday</span>}
                                    {event.type === 'birthday' && <span>Celebration Day</span>}
                                </div>
                            </div>
                        </div>
                        {event.type === 'leave' && (
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${event.data.status === 'Approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                                    event.data.status === 'Pending' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                                        'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                    }`}>
                                    {event.data.status}
                                </span>
                                <button
                                    onClick={() => setSelectedLeave(event.data)}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all"
                                >
                                    <Info size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="p-6 bg-slate-50 dark:bg-slate-950 min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Leave Calendar</h1>
                    <p className="text-slate-500 text-sm">Schedule and track team availability</p>
                </div>
                <div className="flex items-center gap-2">
                    {(user?.role === 'admin' || user?.role === 'hr') ? (
                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                onClick={handleSyncHolidays}
                                disabled={syncing}
                                className={`flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all ${syncing ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <RefreshCcw size={18} className={syncing ? 'animate-spin' : ''} />
                                <span>{syncing ? 'Syncing...' : 'Sync Holidays'}</span>
                            </button>

                            <button
                                onClick={exportToCSV}
                                className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 uppercase text-[10px] tracking-widest active:scale-95"
                            >
                                <Download size={18} />
                                <span>Export Report</span>
                            </button>

                            <button
                                onClick={() => navigate(user.role === 'admin' ? '/admin/leaves/policies' : '/hr/leaves/policies')}
                                className="flex items-center gap-2 px-8 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 uppercase text-[10px] tracking-widest active:scale-95"
                            >
                                <Settings size={18} />
                                <span>Manage Policies</span>
                            </button>
                        </div>
                    ) : (
                        <>
                            <button
                                onClick={() => navigate(user.role === 'hr' ? '/hr/my-leaves' : '/employee/leaves')}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl text-sm font-bold shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-700 font-bold"
                            >
                                <List size={18} /> View Requests
                            </button>
                            <button
                                onClick={() => navigate(user.role === 'hr' ? '/hr/my-leaves' : '/employee/leaves')}
                                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/30 transition-all hover:bg-primary-dark hover:scale-105 font-bold"
                            >
                                <Plus size={18} /> New Request
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Controls & Filters */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-6">
                    {/* Month Picker */}
                    <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
                        <button onClick={prevMonth} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors"><ChevronLeft size={20} /></button>
                        <span className="text-sm font-bold min-w-[140px] text-center uppercase tracking-widest">
                            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={nextMonth} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors"><ChevronRight size={20} /></button>
                        <button onClick={setToday} className="px-3 py-1 text-xs font-bold text-primary hover:bg-primary/10 rounded-lg transition-colors ml-2">Today</button>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            value={filters.department}
                            onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                            className="text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 dark:text-slate-200 transition-colors"
                        >
                            <option value="">All Departments</option>
                            {departments?.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                        <select
                            value={filters.leaveType}
                            onChange={(e) => setFilters(prev => ({ ...prev, leaveType: e.target.value }))}
                            className="text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 dark:text-slate-200 transition-colors"
                        >
                            <option value="">Leave Type</option>
                            <option value="Sick">Sick</option>
                            <option value="Casual">Casual</option>
                            <option value="Annual">Annual</option>
                            <option value="Unpaid">Unpaid</option>
                        </select>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                            className="text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 dark:text-slate-200 transition-colors"
                        >
                            <option value="">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <button
                            onClick={() => setFilters({ department: '', leaveType: '', status: '' })}
                            className="text-xs text-slate-500 hover:text-primary font-bold transition-colors"
                        >
                            Reset Filters
                        </button>
                    </div>

                    {/* View Toggle */}
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        <button
                            onClick={() => setView('month')}
                            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'month' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-primary-light' : 'text-slate-500'}`}
                        >
                            <CalendarIcon size={14} /> Month
                        </button>
                        <button
                            onClick={() => setView('list')}
                            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary dark:text-primary-light' : 'text-slate-500'}`}
                        >
                            <List size={14} /> List
                        </button>
                    </div>
                </div>

                {/* Legend */}
                <div className="mt-6 flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/20" /> Pending</span>
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm shadow-green-500/20" /> Approved</span>
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/20" /> Rejected</span>
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-sm shadow-orange-500/20" /> Holiday</span>
                    <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-sm shadow-pink-500/20" /> Birthday</span>
                </div>
            </div>

            {/* Calendar Grid / List View */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800">
                {view === 'month' ? (
                    <>
                        <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{day}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-[1px] bg-slate-100 dark:bg-slate-800">
                            {renderCalendar()}
                        </div>
                    </>
                ) : (
                    <div className="max-h-[600px] overflow-y-auto scrollbar-hide">
                        {renderListView()}
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedLeave && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative border border-slate-200 dark:border-slate-800"
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedLeave(null)}
                                className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors z-10"
                            >
                                <X size={20} />
                            </button>

                            <div className="p-8">
                                <div className="flex items-start gap-6 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800 transition-colors">
                                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-2xl font-black">
                                        {selectedLeave.userId?.name ? selectedLeave.userId.name[0] : '?'}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-800 dark:text-white transition-colors">{selectedLeave.userId?.name || 'Unknown Employee'}</h2>
                                        <p className="text-slate-500 dark:text-slate-400 transition-colors">{selectedLeave.userId?.email}</p>
                                        <span className={`inline-block mt-3 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest ${selectedLeave.status === 'Approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                                            selectedLeave.status === 'Pending' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                                                'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                            }`}>
                                            {selectedLeave.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-2">Leave Type</h4>
                                            <div className="flex items-center gap-3">
                                                <div className="w-3 h-3 rounded-full bg-purple-500 shadow-lg shadow-purple-500/20" />
                                                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{selectedLeave.leaveType}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-2">Reason</h4>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 italic font-medium leading-relaxed">"{selectedLeave.reason}"</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-1">Start Date</h4>
                                            <p className="text-sm font-black text-slate-800 dark:text-white uppercase">{new Date(selectedLeave.startDate).toLocaleDateString()}</p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                            <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-1">End Date</h4>
                                            <p className="text-sm font-black text-slate-800 dark:text-white uppercase">{new Date(selectedLeave.endDate).toLocaleDateString()}</p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl col-span-2 flex items-center justify-between">
                                            <div>
                                                <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-1">Duration</h4>
                                                <p className="text-sm font-black text-slate-800 dark:text-white">{selectedLeave.totalDays} Days</p>
                                            </div>
                                            {selectedLeave.isHalfDay && (
                                                <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded text-[10px] font-black uppercase">Half Day</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 space-y-3">
                                    <h4 className="text-[10px] uppercase tracking-widest font-black text-slate-400">Approval Flow</h4>
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
                                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shadow-sm transition-transform group-hover:scale-110">
                                            <Info size={18} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <p className="text-xs font-black text-slate-700 dark:text-slate-200">Department Head</p>
                                                <span className="text-[10px] font-black text-blue-500 uppercase">Pending</span>
                                            </div>
                                            <p className="text-[10px] text-slate-500">Awaiting technical manager review</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-10 flex justify-end">
                                    <button
                                        onClick={() => setSelectedLeave(null)}
                                        className="px-8 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl text-sm font-black transition-all hover:bg-red-50 hover:text-red-500"
                                    >
                                        Close Details
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LeaveCalendar;
