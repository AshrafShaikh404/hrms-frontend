import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme'; // Ensure hook is imported
import { themeColors } from '../../utils/themeColors';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmModal from '../../components/common/ConfirmModal';

const HRLeaveRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('Pending');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });
    const { user } = useAuth();

    const { theme } = useTheme();
    const primaryColorHex = themeColors[theme.primaryColor]?.primary || '#4f46e5';

    useEffect(() => {
        fetchRequests();
    }, [statusFilter]);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/leave/all?status=${statusFilter}`);
            if (res.success) {
                // Filter out the current user's (HR) own requests from the management list
                const filtered = res.data.filter(leave => {
                    const leaveUserId = leave.userId?._id || leave.userId;
                    return leaveUserId !== user?._id;
                });
                setRequests(filtered);
            }
        } catch (err) {
            toast.error('Failed to fetch leave requests');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'info',
            title: 'Approve Request',
            message: 'Are you sure you want to approve this leave request? This will affect the employee\'s leave balance.',
            onConfirm: () => proceedApprove(id)
        });
    };

    const proceedApprove = async (id) => {
        setActionLoading(true);
        try {
            const res = await api.patch(`/leave/${id}/approve`);
            if (res.success) {
                toast.success('Leave approved successfully');
                fetchRequests();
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
                fetchRequests();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to reject');
        } finally {
            setActionLoading(false);
        }
    };

    const StatusBadge = ({ status }) => {
        const colors = {
            Pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
            Approved: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
            Rejected: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
            Cancelled: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
        };
        return (
            <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${colors[status] || 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                {status}
            </span>
        );
    };

    const stats = {
        pending: requests.filter(r => r.status === 'Pending').length,
        approved: requests.filter(r => r.status === 'Approved').length,
        rejected: requests.filter(r => r.status === 'Rejected').length
    };

    if (loading) return <LoadingSpinner message="Loading Leave Requests..." />;

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Leave Requests</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage team leave approvals</p>
                </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-2 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 w-fit transition-colors">
                {['Pending', 'Approved', 'Rejected'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        style={statusFilter === status ? { backgroundColor: primaryColorHex, color: 'white', boxShadow: `0 10px 15px -3px ${primaryColorHex}40` } : {}}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${statusFilter === status
                            ? 'shadow-lg'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Requests Table */}
            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700">
                                <th className="pb-4 pl-4">Employee</th>
                                <th className="pb-4">Type</th>
                                <th className="pb-4">Start Date</th>
                                <th className="pb-4">End Date</th>
                                <th className="pb-4">Days</th>
                                <th className="pb-4">Reason</th>
                                <th className="pb-4">Status</th>
                                <th className="pb-4 pr-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            {requests.map((leave) => (
                                <tr key={leave._id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="py-4 pl-4">
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                {leave.userId?.name || leave.employeeId?.firstName + ' ' + leave.employeeId?.lastName || 'Unknown'}
                                            </p>
                                            <p className="text-xs text-slate-400 dark:text-slate-500">{leave.employeeId?.department || leave.userId?.email}</p>
                                        </div>
                                    </td>
                                    <td className="py-4 font-bold text-slate-900 dark:text-slate-100">{leave.leaveType}</td>
                                    <td className="py-4">{new Date(leave.startDate).toLocaleDateString('en-GB')}</td>
                                    <td className="py-4">{new Date(leave.endDate).toLocaleDateString('en-GB')}</td>
                                    <td className="py-4 font-bold">{leave.totalDays}</td>
                                    <td className="py-4 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                                    <td className="py-4">
                                        <StatusBadge status={leave.status} />
                                    </td>
                                    <td className="py-4 pr-4 text-right">
                                        {leave.status === 'Pending' && (
                                            <div className="flex gap-2 justify-end">
                                                {leave.userId?._id === user?._id || leave.userId === user?._id ? (
                                                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 italic">Self Request (Admin only)</span>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(leave._id)}
                                                            disabled={actionLoading}
                                                            className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedLeave(leave);
                                                                setShowRejectModal(true);
                                                            }}
                                                            className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                        {leave.status === 'Rejected' && leave.rejectionReason && (
                                            <span className="text-xs text-red-500 cursor-help" title={leave.rejectionReason}>
                                                ℹ️ Reason
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center text-slate-400 dark:text-slate-500 italic">
                                        No {statusFilter.toLowerCase()} leave requests found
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
                                    className="text-slate-400 hover:text-slate-700 transition-colors"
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

export default HRLeaveRequests;

