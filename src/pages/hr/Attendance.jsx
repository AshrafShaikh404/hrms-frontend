import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Download, Search, Filter, Clock, UserCheck, UserX, AlertCircle, MapPin, X } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const HRAttendance = () => {
    const [stats, setStats] = useState({ staff: 0, present: 0, late: 0, absent: 0, requests: 0 });
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedLocation, setSelectedLocation] = useState(null);

    // Search and Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All Status');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/attendance/all?date=${filterDate}`);
                if (res.success) {
                    setAttendance(res.data);

                    // Stats Calculation
                    const s = {
                        staff: res.data.length || 1,
                        present: 0, late: 0, absent: 0, requests: 0
                    };

                    res.data.forEach(r => {
                        if (r.status === 'Present') s.present++;
                        if (r.status === 'Late') s.late++;
                        if (r.status === 'Absent') s.absent++;
                        if (r.correctionRequest?.status === 'Pending') s.requests++;
                    });
                    setStats(s);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [filterDate]);

    // Derived Filtered Data
    const filteredAttendance = attendance.filter(record => {
        const name = record.userId?.name || '';
        const id = record.userId?._id || '';
        const term = searchTerm.trim().toLowerCase();

        const matchesSearch = !term || name.toLowerCase().includes(term) || id.toLowerCase().includes(term);
        const matchesStatus = filterStatus === 'All Status' || record.status === filterStatus;

        return matchesSearch && matchesStatus;
    });


    const handleExportCSV = () => {
        if (!attendance.length) return;

        const headers = ['Employee Name', 'Employee ID', 'Date', 'Status', 'Check In', 'Check In Location', 'Check Out', 'Check Out Location', 'Work Duration (mins)'];
        // Exporting FILTERED data makes more sense usually, but sticking to "All" for report or filtered? 
        // Let's export what is visible or all? User asked for "Export functionality". Usually exports current view.
        // Let's export filteredAttendance.

        const rows = filteredAttendance.map(record => [
            record.userId?.name || 'Unknown',
            record.userId?._id || 'N/A',
            new Date(record.date).toLocaleDateString(),
            record.status,
            record.checkIn?.time ? new Date(record.checkIn.time).toLocaleTimeString() : '-',
            record.checkIn?.location?.address || '-',
            record.checkOut?.time ? new Date(record.checkOut.time).toLocaleTimeString() : '-',
            record.checkOut?.location?.address || '-',
            record.workDuration || 0
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(item => `"${item}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `attendance_report_${filterDate}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const StatusBadge = ({ status }) => {
        const styles = {
            Present: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
            Late: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
            Absent: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
            HalfDay: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
        };
        return (
            <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${styles[status] || 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                {status}
            </span>
        );
    };

    if (loading) return <LoadingSpinner message="Loading Attendance Dashboard..." />;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Attendance Management</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Monitor daily logs and approve corrections</p>
                </div>
                <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-all text-xs uppercase tracking-wider cursor-pointer active:scale-95"
                >
                    <Download size={16} /> Export CSV
                </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* Total Staff */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
                        <UserCheck size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Total Staff</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.staff}</h3>
                    </div>
                </div>

                {/* Present */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                        <UserCheck size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Present</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.present}</h3>
                    </div>
                </div>

                {/* Late */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-xl">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Late</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.late}</h3>
                    </div>
                </div>

                {/* Absent */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                    <div className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl">
                        <UserX size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Absent</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.absent}</h3>
                    </div>
                </div>

                {/* Pending */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-xl">
                        <AlertCircle size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Pending Request</p>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">{stats.requests}</h3>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-800 p-2 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-transparent font-medium text-slate-700 dark:text-slate-200 focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                </div>
                <div className="h-8 w-px bg-slate-100 dark:bg-slate-700"></div>
                <div className="relative min-w-[200px] flex items-center gap-2 pr-4">
                    <Filter size={18} className="text-slate-400 dark:text-slate-500" />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full bg-transparent font-bold text-slate-700 dark:text-slate-200 outline-none cursor-pointer appearance-none"
                    >
                        <option>All Status</option>
                        <option>Present</option>
                        <option>Late</option>
                        <option>Absent</option>
                        <option>HalfDay</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                            <th className="pb-4 pl-4">Employee</th>
                            <th className="pb-4">In / Out</th>
                            <th className="pb-4">Duration</th>
                            <th className="pb-4">Status</th>
                            <th className="pb-4">Correction</th>
                            <th className="pb-4 text-right pr-6">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {filteredAttendance.map((record) => (
                            <tr key={record._id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/80 dark:hover:bg-slate-900/30 transition-colors group">
                                <td className="py-4 pl-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xs transition-colors">
                                            {record.userId?.name?.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 dark:text-slate-100">{record.userId?.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">ID: EMP-{record.userId?._id?.substring(20)}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-4">
                                    <div className="flex flex-col gap-1 font-mono text-xs">
                                        <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                            ↙ {record.checkIn?.time ? new Date(record.checkIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </span>
                                        <span className="text-rose-500 dark:text-rose-400 font-bold flex items-center gap-1">
                                            ↗ {record.checkOut?.time ? new Date(record.checkOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </span>
                                        {record.checkIn?.location ? (
                                            <div
                                                onClick={record.checkIn.location.lat && record.checkIn.location.lng ? () => setSelectedLocation({
                                                    lat: record.checkIn.location.lat,
                                                    lng: record.checkIn.location.lng,
                                                    address: record.checkIn.location.address || "Address not available"
                                                }) : undefined}
                                                className={`mt-1 flex items-start gap-1 group/loc ${record.checkIn.location.lat ? 'cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 p-1 -ml-1 rounded-md transition-all' : ''}`}
                                            >
                                                <MapPin size={10} className="text-emerald-500 dark:text-emerald-400 mt-0.5 shrink-0" />
                                                <span className={`text-[9px] text-slate-400 dark:text-slate-500 font-bold max-w-[120px] line-clamp-1 group-hover/loc:line-clamp-none transition-all ${record.checkIn.location.lat ? 'group-hover/loc:text-indigo-600 dark:group-hover/loc:text-indigo-400' : ''}`} title={`Check-in: ${record.checkIn.location.address || 'GPS Coordinates Only'}`}>
                                                    IN: {record.checkIn.location.address || `${record.checkIn.location.lat.toFixed(4)}, ${record.checkIn.location.lng.toFixed(4)}`}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-[9px] text-slate-300 dark:text-slate-600 italic pl-3">No Check-in Loc</span>
                                        )}
                                        {record.checkOut?.location ? (
                                            <div
                                                onClick={record.checkOut.location.lat && record.checkOut.location.lng ? () => setSelectedLocation({
                                                    lat: record.checkOut.location.lat,
                                                    lng: record.checkOut.location.lng,
                                                    address: record.checkOut.location.address || "Address not available"
                                                }) : undefined}
                                                className={`mt-1 flex items-start gap-1 group/loc ${record.checkOut.location.lat ? 'cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 p-1 -ml-1 rounded-md transition-all' : ''}`}
                                            >
                                                <MapPin size={10} className="text-rose-500 dark:text-rose-400 mt-0.5 shrink-0" />
                                                <span className={`text-[9px] text-slate-400 dark:text-slate-500 font-bold max-w-[120px] line-clamp-1 group-hover/loc:line-clamp-none transition-all ${record.checkOut.location.lat ? 'group-hover/loc:text-rose-600 dark:group-hover/loc:text-rose-400' : ''}`} title={`Check-out: ${record.checkOut.location.address || 'GPS Coordinates Only'}`}>
                                                    OUT: {record.checkOut.location.address || `${record.checkOut.location.lat.toFixed(4)}, ${record.checkOut.location.lng.toFixed(4)}`}
                                                </span>
                                            </div>
                                        ) : (
                                            record.checkOut?.time && <span className="text-[9px] text-slate-300 dark:text-slate-600 italic pl-3">No Check-out Loc</span>
                                        )}
                                    </div>
                                </td>
                                <td className="py-4 font-bold text-slate-600 dark:text-slate-400">
                                    {record.workDuration ? `${(record.workDuration / 60).toFixed(1)}h` : '-'}
                                </td>
                                <td className="py-4"><StatusBadge status={record.status} /></td>
                                <td className="py-4">
                                    {record.correctionRequest?.status === 'Pending' ? (
                                        <div className="inline-flex items-center gap-1 border border-orange-200 dark:border-orange-900/40 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded">
                                            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                                            <span className="text-[10px] font-bold text-orange-700 dark:text-orange-400">Requesting Change</span>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-bold text-slate-300 dark:text-slate-600 italic">No Request</span>
                                    )}
                                </td>
                                <td className="py-4 text-right pr-6">
                                    {record.correctionRequest?.status === 'Pending' ? (
                                        <button className="text-orange-600 dark:text-orange-400 font-bold text-xs hover:text-orange-800 dark:hover:text-orange-300 border border-orange-200 dark:border-orange-900/40 px-3 py-1 rounded-lg bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors">Review</button>
                                    ) : (
                                        <button className="text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:text-indigo-800 dark:hover:text-indigo-300">Manual Log</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Map View Modal */}
            {selectedLocation && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in zoom-in-95" onClick={() => setSelectedLocation(null)}>
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] w-full max-w-3xl p-0 shadow-2xl relative overflow-hidden transition-colors" onClick={e => e.stopPropagation()}>
                        {/* Header */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-white/80 dark:bg-slate-800/80 backdrop-blur-md absolute top-0 left-0 right-0 z-10 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                                    <MapPin size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-800 dark:text-slate-100 text-lg">Location Verification</h3>
                                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{selectedLocation.address || 'Unknown Location'}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedLocation(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400 dark:text-slate-500 transition-colors">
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
                                className="w-full h-full"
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
                                    className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2 pointer-events-auto"
                                >
                                    Open in Google Maps <MapPin size={16} />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HRAttendance;
