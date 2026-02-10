import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';

const Attendance = () => {
    const [today, setToday] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const [location, setLocation] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Correction Modal State
    const [showCorrectionModal, setShowCorrectionModal] = useState(false);
    const [correctionData, setCorrectionData] = useState({ date: '', requestedCheckIn: '', requestedCheckOut: '', reason: '' });
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    // Clock Interval
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Unified location capture logic with detailed error handling
    const captureLocation = (isRetry = false) => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser");
            return;
        }

        const successHandler = (pos) => {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            if (isRetry) toast.success("Location captured (Low Accuracy mode)");
        };

        const errorHandler = (err) => {
            console.error(`Location error (${isRetry ? 'low' : 'high'} accuracy):`, err);

            // If high accuracy failed, try low accuracy
            if (!isRetry) {
                console.log("Retrying with low accuracy...");
                navigator.geolocation.getCurrentPosition(
                    successHandler,
                    (retryErr) => handleFinalError(retryErr),
                    { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
                );
            } else {
                handleFinalError(err);
            }
        };

        const handleFinalError = (err) => {
            let msg = "Could not capture location.";
            switch (err.code) {
                case 1: msg = "Location permission denied. Please allow access in browser settings."; break;
                case 2: msg = "Location unavailable. Check your device GPS/Network."; break;
                case 3: msg = "Location request timed out. Please refresh."; break;
            }
            toast.error(msg);
        };

        // First attempt: High Accuracy
        navigator.geolocation.getCurrentPosition(
            successHandler,
            errorHandler,
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
    };

    // Initial load
    useEffect(() => {
        captureLocation();

        // Background Watcher (keep this simple just to update if moved)
        const watchId = navigator.geolocation.watchPosition(
            (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            (err) => console.log("Watch error (ignorable):", err),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, []);

    const fetchAttendance = async () => {
        try {
            const res = await api.get('/attendance/me');
            if (res.success) {
                setToday(res.data.today);
                setHistory(res.data.history);
            }
        } catch (err) {
            console.error("Fetch error", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    const handleAction = async (type) => {
        setActionLoading(true);
        setError('');

        const payload = {
            device: navigator.userAgent
        };

        // If location is still null, try one last immediate capture
        let currentLoc = location;
        if (!currentLoc && navigator.geolocation) {
            try {
                const pos = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 5000
                    });
                });
                currentLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setLocation(currentLoc);
            } catch (err) {
                console.error("Last-second location capture failed", err);
            }
        }

        // If location is available, try to get the address
        if (currentLoc) {
            payload.lat = currentLoc.lat;
            payload.lng = currentLoc.lng;

            try {
                const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${currentLoc.lat}&lon=${currentLoc.lng}`, {
                    headers: { 'User-Agent': 'HRMS-App' }
                });
                const geoData = await geoRes.json();
                payload.address = geoData.display_name || 'Address fetch failed';
            } catch (geoErr) {
                console.error("Reverse geocoding failed", geoErr);
                payload.address = 'Geolocation service unavailable';
            }
        }

        try {
            const res = await api.post(`/attendance/${type}`, payload);
            if (res.success) {
                fetchAttendance();
            }
        } catch (err) {
            console.error(`Attendance ${type} failed:`, err);
            setError(err.response?.data?.message || 'Operation failed. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCorrectionSubmit = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError('');

        try {
            // Combine date with times to create full timestamps
            const checkInDateTime = new Date(`${correctionData.date}T${correctionData.requestedCheckIn}`);
            const checkOutDateTime = correctionData.requestedCheckOut
                ? new Date(`${correctionData.date}T${correctionData.requestedCheckOut}`)
                : null;

            const payload = {
                date: correctionData.date,
                requestedCheckIn: checkInDateTime.toISOString(),
                requestedCheckOut: checkOutDateTime ? checkOutDateTime.toISOString() : undefined,
                reason: correctionData.reason
            };

            const res = await api.post('/attendance/correction', payload);
            if (res.success) {
                setShowCorrectionModal(false);
                setCorrectionData({ date: '', requestedCheckIn: '', requestedCheckOut: '', reason: '' });
                fetchAttendance(); // Refresh data
                toast.success('Correction request submitted');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit correction request');
        } finally {
            setActionLoading(false);
        }
    };

    // Calculate Weekly Stats
    const getWeeklyStats = () => {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday as start of week
        startOfWeek.setHours(0, 0, 0, 0);

        const weekRecords = history.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate >= startOfWeek && recordDate <= today;
        });

        const totalHours = weekRecords.reduce((acc, curr) => acc + (curr.workDuration || 0), 0) / 60;
        const lateMarks = weekRecords.filter(r => r.status === 'Late').length;

        return {
            totalHours: totalHours.toFixed(1),
            lateMarks,
            percentage: Math.min((totalHours / 40) * 100, 100).toFixed(0) // Goal of 40 hours
        };
    };

    const StatusBadge = ({ status }) => {
        const colors = {
            Present: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50',
            Absent: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50',
            Late: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800/50',
            HalfDay: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800/50',
            OnLeave: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50',
        };
        return (
            <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors ${colors[status] || 'bg-gray-100 dark:bg-gray-800/50 text-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                {status}
            </span>
        );
    };

    if (loading) return <LoadingSpinner message="Loading Attendance Portal..." />;

    const isCheckedIn = !!today?.checkIn?.time;
    const isCheckedOut = !!today?.checkOut?.time;

    const handleClockAction = (type) => {
        setModalConfig({
            isOpen: true,
            type: type === 'check-in' ? 'info' : 'warning',
            title: type === 'check-in' ? 'Check In' : 'Check Out',
            message: `Are you sure you want to ${type.replace('-', ' ')} now?`,
            onConfirm: () => handleAction(type)
        });
    };

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 md:space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Attendance Portal</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Track your time and daily logs</p>
                </div>
                <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3 transition-colors">
                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Current Time</span>
                    <span className="text-lg sm:text-xl font-black text-primary dark:text-primary-light font-mono">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* Main Clock Card */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-12 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden transition-colors">
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] bg-[radial-gradient(var(--color-primary)_1px,transparent_1px)] [background-size:24px_24px]"></div>

                    <div className="relative z-10 text-center">
                        <div className="flex flex-col items-center gap-4 mb-8 md:mb-10">
                            <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-[8px] border-slate-50 dark:border-slate-900 shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] flex items-center justify-center bg-white dark:bg-slate-800 transition-colors">
                                <div className="text-center">
                                    <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
                                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </h1>
                                    <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mt-2">
                                        {currentTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </p>
                                </div>
                            </div>

                            {/* Location Status Indicator */}
                            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 rounded-full border border-slate-100 dark:border-slate-700/50 group transition-all">
                                <div className={`w-2 h-2 rounded-full ${location ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400 animate-bounce'}`}></div>
                                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                                    {location ? 'Location Captured' : 'Detecting Location...'}
                                </span>
                                {navigator.geolocation && (
                                    <button
                                        onClick={() => {
                                            setLocation(null);
                                            captureLocation(true); // Argument isRetry=true to show success toast
                                        }}
                                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
                                        title="Refresh Location"
                                    >
                                        <svg className="w-3 h-3 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

                        {!isCheckedOut ? (
                            <button
                                onClick={() => handleClockAction(isCheckedIn ? 'check-out' : 'check-in')}
                                disabled={actionLoading}
                                className={`w-full sm:w-64 py-4 md:py-5 text-lg font-black rounded-2xl shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-2 mx-auto ${isCheckedIn
                                    ? 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200 dark:shadow-rose-900/20'
                                    : 'bg-primary text-white hover:bg-primary-dark shadow-primary/30 dark:shadow-primary/20'
                                    }`}
                            >
                                {actionLoading ? (
                                    <span className="animate-pulse">Processing...</span>
                                ) : (
                                    <>
                                        {isCheckedIn ?
                                            <><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> Check Out</>
                                            :
                                            <><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> Check In</>
                                        }
                                    </>
                                )}
                            </button>
                        ) : (
                            <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-8 py-4 rounded-2xl font-bold border border-green-100 dark:border-green-800/30 inline-block">
                                ✅ Shift Completed
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-10 md:mt-12 max-w-md mx-auto">
                            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl transition-colors">
                                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Check In Time</p>
                                <p className="text-lg md:text-xl font-bold text-slate-700 dark:text-slate-200">
                                    {today?.checkIn?.time ? new Date(today.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                </p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl transition-colors">
                                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Check Out Time</p>
                                <p className="text-lg md:text-xl font-bold text-slate-700 dark:text-slate-200">
                                    {today?.checkOut?.time ? new Date(today.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side Widgets */}
                <div className="space-y-6">
                    {/* Error Display */}
                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm font-medium animate-in slide-in-from-top-4 transition-colors">
                            <div className="flex items-center gap-2 mb-1">
                                <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <span className="font-bold">Attendance Error</span>
                            </div>
                            {error}
                        </div>
                    )}

                    {/* Status Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                        <div className="flex items-center gap-3 mb-6">
                            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <h3 className="font-bold text-slate-800 dark:text-white">Today's Status</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl transition-colors">
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Status</span>
                                {isCheckedIn ?
                                    <span className="text-xs font-black text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-md border border-green-200 dark:border-green-800/50">PRESENT</span> :
                                    <span className="text-xs font-black text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-3 py-1 rounded-md border border-red-200 dark:border-red-800/50">NOT CHECKED IN</span>
                                }
                            </div>
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl transition-colors">
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Work Mode</span>
                                <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase">OFFICE</span>
                            </div>
                        </div>
                    </div>

                    {/* Notice Card */}
                    <div className="bg-primary rounded-3xl p-6 shadow-xl shadow-primary/20 text-white relative overflow-hidden">
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                        <h3 className="font-bold text-lg mb-2 relative z-10">Notice</h3>
                        <p className="text-white/80 text-sm leading-relaxed mb-6 relative z-10">
                            Forgot to check-out yesterday? Submit a correction request to your HR Manager immediately to avoid pay deduction.
                        </p>
                        <button
                            onClick={() => setShowCorrectionModal(true)}
                            className="w-full py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-sm font-bold border border-white/20 transition-all"
                        >
                            Request Correction
                        </button>
                    </div>

                    {/* Weekly Summary Widget */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                                    <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <h3 className="font-bold text-slate-800 dark:text-white">Weekly Summary</h3>
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">This Week</span>
                        </div>

                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Total Hours</p>
                                    <p className="text-2xl font-black text-slate-900 dark:text-white">{getWeeklyStats().totalHours}h</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Late Marks</p>
                                    <p className="text-2xl font-black text-orange-500">{getWeeklyStats().lateMarks}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-end">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Weekly Goal (40h)</p>
                                    <span className="text-xs font-bold text-primary">{getWeeklyStats().percentage}%</span>
                                </div>
                                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary rounded-full transition-all duration-1000"
                                        style={{ width: `${getWeeklyStats().percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Logs Table */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <h2 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Recent Logs</h2>
                    <a href="#" className="text-xs font-bold text-primary dark:text-primary-light hover:opacity-80 uppercase tracking-wider">View All logs</a>
                </div>

                <div className="overflow-x-auto -mx-2 sm:mx-0">
                    <table className="w-full text-left min-w-[640px]">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                                <th className="pb-4 pl-4 uppercase">Date</th>
                                <th className="pb-4 uppercase">Check In</th>
                                <th className="pb-4 uppercase">Check Out</th>
                                <th className="pb-4 uppercase">Hours</th>
                                <th className="pb-4 pr-4 text-right uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {history.slice(0, 5).map(record => {
                                const checkInTime = record.checkIn?.time ? new Date(record.checkIn.time) : null;
                                const checkOutTime = record.checkOut?.time ? new Date(record.checkOut.time) : null;

                                return (
                                    <tr key={record._id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="py-4 pl-4 font-bold text-slate-900 dark:text-white space-y-0.5">
                                            {record.date ? new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                        </td>
                                        <td className="py-4 text-primary font-mono text-xs">
                                            {checkInTime && !isNaN(checkInTime) ? checkInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() : '-'}
                                        </td>
                                        <td className="py-4 font-mono text-xs opacity-60 dark:opacity-40">
                                            {checkOutTime && !isNaN(checkOutTime) ? checkOutTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() : '-'}
                                        </td>
                                        <td className="py-4 opacity-60 dark:opacity-40">
                                            {record.workDuration ? (record.workDuration / 60).toFixed(1) + 'h' : '-'}
                                        </td>
                                        <td className="py-4 pr-4 text-right">
                                            <StatusBadge status={record.status} />
                                        </td>
                                    </tr>
                                );
                            })}
                            {history.length === 0 && (
                                <tr><td colSpan="5" className="py-8 text-center text-slate-400 font-medium">No logs found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showCorrectionModal && (
                <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-8 md:p-10 shadow-2xl animate-in zoom-in-95 relative border border-transparent dark:border-slate-800 transition-colors">
                        <button onClick={() => setShowCorrectionModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>

                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Request Correction</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 font-medium">Missing a log? Submit a request to your manager.</p>

                        <form onSubmit={handleCorrectionSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Date for Correction</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary transition-all outline-none"
                                    value={correctionData.date}
                                    onChange={(e) => setCorrectionData({ ...correctionData, date: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Requested Check In</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary transition-all outline-none"
                                        value={correctionData.requestedCheckIn}
                                        onChange={(e) => setCorrectionData({ ...correctionData, requestedCheckIn: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Requested Check Out</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary transition-all outline-none"
                                        value={correctionData.requestedCheckOut}
                                        onChange={(e) => setCorrectionData({ ...correctionData, requestedCheckOut: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Reason for correction</label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="e.g., Forgot to check out, Internet issues..."
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 font-medium text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 resize-none outline-none"
                                    value={correctionData.reason}
                                    onChange={(e) => setCorrectionData({ ...correctionData, reason: e.target.value })}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="w-full py-5 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 disabled:opacity-50"
                            >
                                {actionLoading ? 'Submitting Request...' : 'Submit Request'}
                            </button>
                        </form>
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

export default Attendance;
