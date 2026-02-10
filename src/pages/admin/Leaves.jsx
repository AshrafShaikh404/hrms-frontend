import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmModal from '../../components/common/ConfirmModal';

const AdminLeaves = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchLeaves();
    }, [filter]);

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            const url = filter === 'all' ? '/leave/all' : `/leave/all?status=${filter}`;
            const res = await api.get(url);
            if (res.success) {
                setLeaves(res.data);
            }
        } catch (err) {
            toast.error('Failed to load leaves');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Approve Leave Request',
            message: 'Are you sure you want to approve this leave request? This will be reflected in the attendance record.',
            onConfirm: () => executeApprove(id)
        });
    };

    const executeApprove = async (id) => {
        setActionLoading(true);
        try {
            const res = await api.patch(`/leave/${id}/approve`);
            if (res.success) {
                toast.success('Leave approved');
                fetchLeaves();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to approve');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            toast.error('Rejection reason is required');
            return;
        }
        setActionLoading(true);
        try {
            const res = await api.patch(`/leave/${selectedLeave._id}/reject`, { rejectionReason });
            if (res.success) {
                toast.success('Leave rejected');
                setShowRejectModal(false);
                setRejectionReason('');
                setSelectedLeave(null);
                fetchLeaves();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reject');
        } finally {
            setActionLoading(false);
        }
    };

    const handleLock = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'info',
            title: 'Lock Leave for Payroll',
            message: 'Locking this leave will mark it for final payroll calculation. This action cannot be undone and prevents further changes.',
            onConfirm: () => executeLock(id)
        });
    };

    const executeLock = async (id) => {
        setActionLoading(true);
        try {
            const res = await api.patch(`/leave/${id}/lock`);
            if (res.success) {
                toast.success('Leave locked for payroll');
                fetchLeaves();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to lock leave');
        } finally {
            setActionLoading(false);
        }
    };

    const stats = {
        total: leaves.length,
        pending: leaves.filter(l => l.status === 'Pending').length,
        approved: leaves.filter(l => l.status === 'Approved').length,
        rejected: leaves.filter(l => l.status === 'Rejected').length,
        locked: leaves.filter(l => l.isLocked).length
    };

    const StatusBadge = ({ status, isLocked }) => {
        const colors = {
            Pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
            Approved: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
            Rejected: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
            Cancelled: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
        };
        return (
            <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${colors[status]}`}>
                    {status}
                </span>
                {isLocked && (
                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-[10px] font-bold uppercase">
                        🔒
                    </span>
                )}
            </div>
        );
    };

    if (loading) return <LoadingSpinner message="Loading Leave Data..." />;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Leave Management</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Global overview and control</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Total</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-slate-100">{stats.total}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-[2.5rem] p-6 shadow-sm border border-yellow-100 dark:border-yellow-900/30 transition-colors">
                    <p className="text-[10px] font-black text-yellow-600 dark:text-yellow-400 uppercase tracking-widest mb-2">Pending</p>
                    <p className="text-3xl font-black text-yellow-700 dark:text-yellow-300">{stats.pending}</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-[2.5rem] p-6 shadow-sm border border-green-100 dark:border-green-900/30 transition-colors">
                    <p className="text-[10px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest mb-2">Approved</p>
                    <p className="text-3xl font-black text-green-700 dark:text-green-300">{stats.approved}</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-[2.5rem] p-6 shadow-sm border border-red-100 dark:border-red-900/30 transition-colors">
                    <p className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest mb-2">Rejected</p>
                    <p className="text-3xl font-black text-red-700 dark:text-red-300">{stats.rejected}</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-[2.5rem] p-6 shadow-sm border border-purple-100 dark:border-purple-900/30 transition-colors">
                    <p className="text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-2">Locked</p>
                    <p className="text-3xl font-black text-purple-700 dark:text-purple-300">{stats.locked}</p>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 w-fit transition-colors">
                {['all', 'Pending', 'Approved', 'Rejected'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all capitalize ${filter === status
                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Leaves Table */}
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                                <th className="pb-4 pl-4">Employee</th>
                                <th className="pb-4">Type</th>
                                <th className="pb-4">Dates</th>
                                <th className="pb-4">Days</th>
                                <th className="pb-4">Reason</th>
                                <th className="pb-4">Status</th>
                                <th className="pb-4 pr-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {leaves.map((leave) => (
                                <tr key={leave._id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                                    <td className="py-4 pl-4">
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                {leave.userId?.name || leave.employeeId?.firstName + ' ' + leave.employeeId?.lastName || 'Unknown'}
                                            </p>
                                            <p className="text-xs text-slate-400 dark:text-slate-500">{leave.employeeId?.department || leave.userId?.email}</p>
                                        </div>
                                    </td>
                                    <td className="py-4 font-bold text-slate-900 dark:text-slate-100">{leave.leaveType}</td>
                                    <td className="py-4">
                                        <div className="text-xs">
                                            <p className="text-slate-700 dark:text-slate-300">{new Date(leave.startDate).toLocaleDateString('en-GB')}</p>
                                            <p className="text-slate-400 dark:text-slate-500">to {new Date(leave.endDate).toLocaleDateString('en-GB')}</p>
                                        </div>
                                    </td>
                                    <td className="py-4 font-bold">{leave.totalDays}</td>
                                    <td className="py-4 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                                    <td className="py-4">
                                        <StatusBadge status={leave.status} isLocked={leave.isLocked} />
                                    </td>
                                    <td className="py-4 pr-4 text-right">
                                        <div className="flex gap-2 justify-end flex-wrap">
                                            {leave.status === 'Pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(leave._id)}
                                                        disabled={actionLoading}
                                                        className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedLeave(leave);
                                                            setShowRejectModal(true);
                                                        }}
                                                        className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {leave.status === 'Approved' && !leave.isLocked && (
                                                <button
                                                    onClick={() => handleLock(leave._id)}
                                                    disabled={actionLoading}
                                                    className="px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-lg hover:bg-purple-700 disabled:opacity-50"
                                                >
                                                    🔒 Lock
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {leaves.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                                        No leave requests found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden transition-colors">
                        <div className="p-10 space-y-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Reject Leave</h3>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Provide a reason for rejection</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowRejectModal(false);
                                        setRejectionReason('');
                                        setSelectedLeave(null);
                                    }}
                                    className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Rejection Reason</label>
                                <textarea
                                    rows={4}
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    placeholder="Explain why this leave is being rejected..."
                                    className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-2xl p-4 font-medium text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-red-500 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 resize-none"
                                ></textarea>
                            </div>

                            <div className="flex gap-4 pt-2">
                                <button
                                    onClick={() => {
                                        setShowRejectModal(false);
                                        setRejectionReason('');
                                        setSelectedLeave(null);
                                    }}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all disabled:opacity-50"
                                >
                                    {actionLoading ? 'Rejecting...' : 'Reject Leave'}
                                </button>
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

export default AdminLeaves;
