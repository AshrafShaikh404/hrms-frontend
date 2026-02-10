import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HRMyAttendance = () => {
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

        // Background Watcher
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
                    headers: { 'User-Agent': 'HRMS-App-HR' }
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
                toast.success(`Successfully ${type === 'check-in' ? 'checked in' : 'checked out'}`);
                fetchAttendance();
            }
        } catch (err) {
            console.error(`Attendance HR ${type} error:`, err);
            setError(err.response?.data?.message || 'Operation failed. Please try again.');
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCorrectionSubmit = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError('');

        try {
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
                fetchAttendance();
                toast.success('Correction request submitted to Admin');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit correction request');
            toast.error(err.response?.data?.message || 'Submission failed');
        } finally {
            setActionLoading(false);
        }
    };

    // Calculate Weekly Stats
    const getWeeklyStats = () => {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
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
            percentage: Math.min((totalHours / 40) * 100, 100).toFixed(0)
        };
    };

    const StatusBadge = ({ status }) => {
        const colors = {
            Present: 'bg-green-100 text-green-700',
            Absent: 'bg-red-100 text-red-700',
            Late: 'bg-orange-100 text-orange-700',
            HalfDay: 'bg-yellow-100 text-yellow-700',
            OnLeave: 'bg-blue-100 text-blue-700',
        };
        return (
            <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
                {status}
            </span>
        );
    };

    if (loading) return <LoadingSpinner message="Loading My Attendance..." />;

    const isCheckedIn = !!today?.checkIn?.time;
    const isCheckedOut = !!today?.checkOut?.time;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Attendance</h1>
                    <p className="text-slate-500 font-medium mt-1">Track your check-in and check-out</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Time</span>
                    <span className="text-xl font-black text-indigo-600 font-mono">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Clock Card */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:24px_24px]"></div>

                    <div className="relative z-10 text-center">
                        <div className="w-64 h-64 rounded-full border-[8px] border-slate-50 shadow-[0_0_40px_-10px_rgba(0,0,0,0.1)] flex items-center justify-center mx-auto mb-10 bg-white">
                            <div className="text-center">
                                <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
                                    {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </h1>
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">
                                    {currentTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </p>
                            </div>
                        </div>

                        {/* Location Status Indicator */}
                        <div className="flex items-center justify-center gap-2 mb-10 px-4 py-2 bg-slate-50/50 rounded-full border border-slate-100 group transition-all w-fit mx-auto backdrop-blur-sm">
                            <div className={`w-2 h-2 rounded-full ${location ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400 animate-bounce'}`}></div>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                {location ? 'Location Captured' : 'Detecting Location...'}
                            </span>
                            {navigator.geolocation && (
                                <button
                                    onClick={() => {
                                        setLocation(null);
                                        captureLocation(true); // Argument isRetry=true to show success toast
                                    }}
                                    className="p-1 hover:bg-slate-200 rounded-md transition-colors"
                                    title="Refresh Location"
                                >
                                    <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        {!isCheckedOut ? (
                            <button
                                onClick={() => handleAction(isCheckedIn ? 'check-out' : 'check-in')}
                                disabled={actionLoading}
                                className={`w-64 py-5 text-lg font-black rounded-2xl shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-2 mx-auto ${isCheckedIn
                                    ? 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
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
                            <div className="bg-green-50 text-green-700 px-8 py-4 rounded-2xl font-bold border border-green-100 inline-block">
                                ✅ Shift Completed
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-8 mt-12 max-w-md mx-auto">
                            <div className="text-center p-4 bg-slate-50 rounded-2xl">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Check In Time</p>
                                <p className="text-xl font-bold text-slate-700">
                                    {today?.checkIn?.time ? new Date(today.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                </p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 rounded-2xl">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Check Out Time</p>
                                <p className="text-xl font-bold text-slate-700">
                                    {today?.checkOut?.time ? new Date(today.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm font-medium text-center">
                        ❌ {error}
                    </div>
                )}

                {/* Right Side Widgets */}
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <h3 className="font-bold text-slate-800">Today's Status</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</span>
                                {isCheckedIn ?
                                    <span className="text-xs font-black text-green-600 bg-green-100 px-3 py-1 rounded-md">PRESENT</span> :
                                    <span className="text-xs font-black text-red-500 bg-red-50 px-3 py-1 rounded-md">NOT CHECKED IN</span>
                                }
                            </div>
                            <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Work Mode</span>
                                <span className="text-xs font-black text-slate-700 uppercase">OFFICE</span>
                            </div>
                        </div>
                    </div>

                    {/* Notice Card */}
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-6 shadow-xl shadow-indigo-200 text-white relative overflow-hidden">
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                        <h3 className="font-bold text-lg mb-2 relative z-10">Notice</h3>
                        <p className="text-indigo-100 text-sm leading-relaxed mb-6 relative z-10 opacity-90">
                            Missing a punch or need to adjust your timings? Submit a correction request to the Administrator.
                        </p>
                        <button
                            onClick={() => setShowCorrectionModal(true)}
                            className="w-full py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-sm font-bold border border-white/20 transition-all"
                        >
                            Request Correction
                        </button>
                    </div>

                    {/* Weekly Summary Widget */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
                        <div className="flex items-center gap-3 mb-6">
                            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                            <h3 className="font-bold text-slate-800">Weekly Summary</h3>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-end justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Hours</p>
                                    <p className="text-3xl font-black text-slate-900">{getWeeklyStats().totalHours}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Late Marks</p>
                                    <p className="text-xl font-bold text-orange-500">{getWeeklyStats().lateMarks}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <span>Weekly Goal</span>
                                    <span>{getWeeklyStats().percentage}%</span>
                                </div>
                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                                        style={{ width: `${getWeeklyStats().percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Logs Table */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-black text-slate-800 tracking-tight">Recent Logs</h2>
                </div>

                <table className="w-full text-left">
                    <thead>
                        <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                            <th className="pb-4 pl-4">Date</th>
                            <th className="pb-4">Check In</th>
                            <th className="pb-4">Check Out</th>
                            <th className="pb-4">Hours</th>
                            <th className="pb-4 pr-4 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm font-medium text-slate-600">
                        {history.slice(0, 5).map(record => {
                            const checkInTime = record.checkIn?.time ? new Date(record.checkIn.time) : null;
                            const checkOutTime = record.checkOut?.time ? new Date(record.checkOut.time) : null;

                            return (
                                <tr key={record._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 pl-4 font-bold text-slate-900">
                                        {record.date ? new Date(record.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                    </td>
                                    <td className="py-4 text-indigo-600 font-mono text-xs">
                                        {checkInTime && !isNaN(checkInTime) ? checkInTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() : '-'}
                                    </td>
                                    <td className="py-4 font-mono text-xs opacity-60">
                                        {checkOutTime && !isNaN(checkOutTime) ? checkOutTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() : '-'}
                                    </td>
                                    <td className="py-4 opacity-60">
                                        {record.workDuration ? (record.workDuration / 60).toFixed(1) + 'h' : '-'}
                                    </td>
                                    <td className="py-4 pr-4 text-right">
                                        <StatusBadge status={record.status} />
                                    </td>
                                </tr>
                            );
                        })}
                        {history.length === 0 && (
                            <tr><td colSpan="5" className="py-8 text-center text-slate-400 italic">No logs found</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Correction Modal */}
            {showCorrectionModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 relative">
                        <button onClick={() => setShowCorrectionModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>

                        <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Request Correction</h3>
                        <p className="text-slate-500 text-sm mb-8 font-medium">Missing a log? Submit a request to the Admin.</p>

                        <form onSubmit={handleCorrectionSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date for Correction</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full bg-slate-50 border-none rounded-xl p-4 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                    value={correctionData.date}
                                    onChange={(e) => setCorrectionData({ ...correctionData, date: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Requested Check In</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full bg-slate-50 border-none rounded-xl p-4 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                        value={correctionData.requestedCheckIn}
                                        onChange={(e) => setCorrectionData({ ...correctionData, requestedCheckIn: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Requested Check Out</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full bg-slate-50 border-none rounded-xl p-4 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                                        value={correctionData.requestedCheckOut}
                                        onChange={(e) => setCorrectionData({ ...correctionData, requestedCheckOut: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason for correction</label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="e.g., Forgot to check out, Internet issues..."
                                    className="w-full bg-slate-50 border-none rounded-2xl p-4 font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-300 resize-none outline-none"
                                    value={correctionData.reason}
                                    onChange={(e) => setCorrectionData({ ...correctionData, reason: e.target.value })}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={actionLoading}
                                className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
                            >
                                {actionLoading ? 'Submitting Request...' : 'Submit Request'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HRMyAttendance;
