import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useTheme } from '../../hooks/useTheme';
import { themeColors } from '../../utils/themeColors';
import { Calendar, Info, X, Clock, HelpCircle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../components/common/ConfirmModal';

const EmployeeLeaves = () => {
    const [leaves, setLeaves] = useState([]);
    const [balance, setBalance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const [formData, setFormData] = useState({
        leaveType: 'Casual',
        startDate: '',
        endDate: '',
        reason: '',
        isHalfDay: false,
        halfDaySession: 'Morning',
        comments: ''
    });

    const { theme } = useTheme();
    const isDark = theme.themeMode === 'dark' || document.documentElement.classList.contains('dark');

    const fetchLeaves = async () => {
        try {
            const res = await api.get('/leave/me');
            if (res.success) {
                setLeaves(res.data);
            }
        } catch (err) {
            console.error('Failed to load leaves:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBalance = async () => {
        try {
            const res = await api.get('/leave/balance');
            if (res.success) {
                setBalance(res.data);
            }
        } catch (err) {
            console.error('Failed to load balance:', err);
        }
    };

    useEffect(() => {
        fetchLeaves();
        fetchBalance();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setActionLoading(true);

        try {
            const res = await api.post('/leave/apply', formData);
            if (res.success) {
                toast.success('Leave Request Sent! Admin & HR have been notified.');
                setShowForm(false);
                setFormData({ leaveType: 'Casual', startDate: '', endDate: '', reason: '', isHalfDay: false, halfDaySession: 'Morning' });
                fetchLeaves();
                fetchBalance();
            }
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to submit leave request';
            setError(message);
            toast.error(message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Cancel Leave Request',
            message: 'Are you sure you want to cancel this leave request? This action cannot be undone once confirmed by the system.',
            onConfirm: () => proceedCancel(id)
        });
    };

    const proceedCancel = async (id) => {
        try {
            const res = await api.post(`/leave/cancel/${id}`);
            if (res.success) {
                toast.success('Leave cancelled successfully');
                fetchLeaves();
                fetchBalance();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to cancel leave');
        }
    };

    const calculateRequestedDays = (startDate, endDate, isHalfDay) => {
        if (!startDate) return 0;
        if (isHalfDay) return 0.5;
        if (!endDate) return 1;

        let count = 0;
        const current = new Date(startDate);
        const end = new Date(endDate);

        // Reset hours to avoid time-of-day issues
        current.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);

        if (current > end) return 0;

        while (current <= end) {
            const dayOfWeek = current.getDay();
            // Exclude Saturday (6) and Sunday (0)
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                count++;
            }
            current.setDate(current.getDate() + 1);
        }
        return count;
    };

    const requestedDays = calculateRequestedDays(formData.startDate, formData.endDate, formData.isHalfDay);
    const availableBalance = balance.find(b => b.leaveType === formData.leaveType)?.remaining || 0;

    const StatusBadge = ({ status }) => {
        const colors = {
            Pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800/50',
            Approved: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50',
            Rejected: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50',
            Cancelled: 'bg-gray-100 dark:bg-gray-800/50 text-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
        };

        return (
            <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors ${colors[status] || 'bg-gray-100 dark:bg-gray-800/50 text-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                {status}
            </span>
        );
    };

    // Button Style (Using classes instead of inline style for better theme-awareness)
    const primaryBtnClass = "bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 transition-all duration-300";

    // Calculate stats
    const stats = {
        total: leaves.length,
        pending: leaves.filter(l => l.status === 'Pending').length,
        approved: leaves.filter(l => l.status === 'Approved').length,
        totalBalance: balance.reduce((sum, b) => sum + b.remaining, 0)
    };

    if (loading) return <LoadingSpinner message="Loading Leave Portal..." />;

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 md:space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Leave Portal</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage your time off requests</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className={`w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-black flex items-center justify-center gap-2 ${primaryBtnClass}`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Apply Leave
                </button>
            </div>

            {/* Error Display */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm font-medium">
                    ❌ {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Total Balance</p>
                    <p className="text-3xl md:text-4xl font-black text-primary">{stats.totalBalance}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Days available</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Requests</p>
                    <p className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">{stats.total}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Total submitted</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-yellow-100 dark:border-yellow-800/30 transition-colors duration-300">
                    <p className="text-[10px] font-black text-yellow-600 dark:text-yellow-500 uppercase tracking-widest mb-2">Pending</p>
                    <p className="text-3xl md:text-4xl font-black text-yellow-700 dark:text-yellow-400">{stats.pending}</p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-1">Awaiting approval</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-green-100 dark:border-green-800/30 transition-colors duration-300">
                    <p className="text-[10px] font-black text-green-600 dark:text-green-500 uppercase tracking-widest mb-2">Approved</p>
                    <p className="text-3xl md:text-4xl font-black text-green-700 dark:text-green-400">{stats.approved}</p>
                    <p className="text-xs text-green-600 dark:text-green-500 mt-1">This year</p>
                </div>
            </div>

            {/* Leave Balance Cards */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight mb-4 md:mb-6">Leave Balance</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
                    {balance.map((item) => (
                        <div key={item.leaveType} className="bg-slate-50 dark:bg-slate-900/50 rounded-xl md:rounded-2xl p-4 md:p-5 text-center transition-colors duration-300 border border-transparent hover:border-primary/20">
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
                                {item.leaveType}
                            </p>
                            <p className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{item.remaining}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">of {item.total} days</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Leave History */}
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight mb-4 md:mb-6">Leave History</h2>

                <div className="overflow-x-auto -mx-2 sm:mx-0">
                    <table className="w-full text-left min-w-[640px]">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                                <th className="pb-4 pl-4">Type</th>
                                <th className="pb-4">Start Date</th>
                                <th className="pb-4">End Date</th>
                                <th className="pb-4">Days</th>
                                <th className="pb-4">Reason</th>
                                <th className="pb-4">Status</th>
                                <th className="pb-4 pr-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {leaves.map((leave) => (
                                <tr key={leave._id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="py-3 md:py-4 pl-4 font-bold text-slate-900 dark:text-white">{leave.leaveType}</td>
                                    <td className="py-3 md:py-4">{new Date(leave.startDate).toLocaleDateString('en-GB')}</td>
                                    <td className="py-3 md:py-4">{new Date(leave.endDate).toLocaleDateString('en-GB')}</td>
                                    <td className="py-3 md:py-4 font-bold">{leave.totalDays}</td>
                                    <td className="py-3 md:py-4 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                                    <td className="py-3 md:py-4">
                                        <StatusBadge status={leave.status} />
                                    </td>
                                    <td className="py-3 md:py-4 pr-4 text-right">
                                        {leave.status === 'Pending' && (
                                            <button
                                                onClick={() => handleCancel(leave._id)}
                                                className="px-3 md:px-4 py-1.5 md:py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                        {leave.status === 'Rejected' && leave.rejectionReason && (
                                            <span className="text-xs text-red-500 dark:text-red-400 cursor-help" title={leave.rejectionReason}>
                                                ℹ️ Reason
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {leaves.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-slate-400 dark:text-slate-500 italic">
                                        No leave requests found. Apply for your first leave!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Apply Leave Modal */}
            <AnimatePresence>
                {showForm && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-50 flex justify-end">
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className={`${isDark ? 'bg-[#1a1f2c] text-white border-slate-800' : 'bg-white text-slate-900 border-slate-200'
                                } w-full max-w-xl h-screen shadow-2xl border-l flex flex-col rounded-l-[2.5rem]`}
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="p-10 pb-6 border-b border-slate-800/10 flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tight">Manage Leave Request</h3>
                                    <p className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-sm mt-1`}>Submit and configure your time off</p>
                                </div>
                                <button
                                    onClick={() => setShowForm(false)}
                                    className={`${isDark ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-700'} transition-colors p-2 hover:bg-slate-500/10 rounded-full`}
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-10 py-6 space-y-8 scrollbar-hide">
                                <form onSubmit={handleSubmit} id="leave-form" className="space-y-6 pb-10">
                                    {/* Leave Type */}
                                    <div className="space-y-2">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Leave Type*</label>
                                        <div className="relative">
                                            <select
                                                className={`w-full appearance-none ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                    } border rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-primary transition-all`}
                                                value={formData.leaveType}
                                                onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                            >
                                                {balance.map(b => (
                                                    <option key={b.leaveType} value={b.leaveType}>{b.leaveType} Leave</option>
                                                ))}
                                            </select>
                                            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                                <div className="w-2 h-2 border-r-2 border-b-2 border-slate-400 transform rotate-45 mb-1" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Dates */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Start Date*</label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    required
                                                    min={new Date().toISOString().split('T')[0]}
                                                    className={`w-full ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                        } border rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-primary transition-all`}
                                                    value={formData.startDate}
                                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>End Date*</label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    required={!formData.isHalfDay}
                                                    disabled={formData.isHalfDay}
                                                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                                                    className={`w-full ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                        } border rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-primary transition-all ${formData.isHalfDay ? 'opacity-30' : ''}`}
                                                    value={formData.isHalfDay ? formData.startDate : formData.endDate}
                                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Half Day Toggle */}
                                    <div className="flex items-center justify-between p-4 bg-slate-500/5 rounded-2xl border border-slate-500/10">
                                        <div>
                                            <p className="font-bold text-sm">Half Day</p>
                                            <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-slate-400'} font-medium`}>Apply for half day on the last day</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, isHalfDay: !formData.isHalfDay })}
                                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${formData.isHalfDay ? 'bg-primary' : 'bg-slate-700'
                                                }`}
                                            style={formData.isHalfDay ? { backgroundColor: primaryColorHex } : {}}
                                        >
                                            <motion.div
                                                animate={{ x: formData.isHalfDay ? 24 : 0 }}
                                                className="w-4 h-4 bg-white rounded-full shadow-sm"
                                            />
                                        </button>
                                    </div>

                                    {/* Availability Info */}
                                    <div className="space-y-3 pt-2">
                                        <div className="flex justify-between items-center text-sm font-bold">
                                            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Available Days:</span>
                                            <span className="text-emerald-500 font-bold">{availableBalance.toFixed(1)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm font-bold">
                                            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Requested Days:</span>
                                            <span className={`${requestedDays > availableBalance ? 'text-red-500' : isDark ? 'text-white' : 'text-slate-900'}`}>{requestedDays.toFixed(1)}</span>
                                        </div>
                                    </div>

                                    {/* Reason */}
                                    <div className="space-y-2">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Reason</label>
                                        <textarea
                                            required
                                            rows="3"
                                            placeholder="Personal time"
                                            className={`w-full ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                } border rounded-2xl p-4 font-medium outline-none focus:ring-2 focus:ring-primary transition-all resize-none shadow-sm`}
                                            value={formData.reason}
                                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        ></textarea>
                                    </div>

                                    {/* Comments */}
                                    <div className="space-y-2">
                                        <label className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Comment (Optional)</label>
                                        <textarea
                                            rows="2"
                                            placeholder="Add a comment with your request"
                                            className={`w-full ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
                                                } border rounded-2xl p-4 font-medium outline-none focus:ring-2 focus:ring-primary transition-all resize-none shadow-sm`}
                                            value={formData.comments}
                                            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                                        ></textarea>
                                    </div>
                                </form>
                            </div>

                            {/* Modal Footer */}
                            <div className={`p-10 py-6 border-t ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50/50'}`}>
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className={`flex-1 py-4 font-bold rounded-xl transition-all ${isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                            }`}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        form="leave-form"
                                        disabled={actionLoading || requestedDays === 0 || requestedDays > availableBalance}
                                        className={`flex-[1.5] py-4 rounded-xl font-bold disabled:opacity-50 ${primaryBtnClass}`}
                                    >
                                        {actionLoading ? 'Submitting...' : 'Submit Request'}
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

export default EmployeeLeaves;
