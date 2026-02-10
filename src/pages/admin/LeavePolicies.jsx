import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';

const LeavePolicies = () => {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [formData, setFormData] = useState({ leaveType: 'Casual', maxDaysPerYear: 10, isActive: true, description: '', requiresApproval: true });
    const [editingId, setEditingId] = useState(null);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const fetchPolicies = async () => {
        try {
            const response = await api.get('/leave/policies');
            if (response.success) {
                setPolicies(response.data);
            }
        } catch (err) {
            setError('Failed to fetch leave policies');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicies();
    }, []);

    const handleDelete = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Delete Leave Policy',
            message: 'Are you sure you want to delete this policy? This will remove this leave type from all employee entitlements.',
            onConfirm: () => executeDelete(id)
        });
    };

    const executeDelete = async (id) => {
        try {
            await api.delete(`/leave/policies/${id}`);
            setPolicies(policies.filter(p => p._id !== id));
            toast.success('Policy deleted successfully');
        } catch (err) {
            toast.error('Failed to delete policy');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                const res = await api.put(`/leave/policies/${editingId}`, formData);
                if (res.success) {
                    setPolicies(policies.map(p => p._id === editingId ? res.data : p));
                    toast.success('Policy updated successfully');
                }
            } else {
                const res = await api.post('/leave/policies', formData);
                if (res.success) {
                    setPolicies([...policies, res.data]);
                    toast.success('Policy created successfully');
                }
            }
            closeModal();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const openEdit = (policy) => {
        setFormData({
            leaveType: policy.leaveType,
            maxDaysPerYear: policy.maxDaysPerYear,
            isActive: policy.isActive ?? true,
            description: policy.description || '',
            requiresApproval: policy.requiresApproval ?? true
        });
        setEditingId(policy._id);
        setShowModal(true);
    };

    const openAdd = () => {
        setFormData({ leaveType: 'Casual', maxDaysPerYear: 10, isActive: true, description: '', requiresApproval: true });
        setEditingId(null);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
    };

    const filteredPolicies = policies.filter(p => {
        const term = searchTerm.trim().toLowerCase();
        return !term || p.leaveType.toLowerCase().includes(term);
    });


    if (loading) return (
        <div className="p-8 flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50 dark:bg-slate-900/50 transition-colors duration-300">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Leave Policies</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Configure annual leave limits and types</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search policies..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2.5 w-full sm:w-64 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-primary outline-none bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors"
                        />
                    </div>

                    <button
                        onClick={openAdd}
                        className="bg-primary hover:opacity-90 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Policy
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence>
                    {filteredPolicies.map((policy) => (
                        <motion.div
                            key={policy._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all relative group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{policy.leaveType}</h3>
                                <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${policy.isActive ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
                                    {policy.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            {policy.description && (
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{policy.description}</p>
                            )}

                            <div className="flex items-center gap-2 mb-4">
                                <div className={`w-2 h-2 rounded-full ${policy.requiresApproval ? 'bg-amber-400' : 'bg-blue-400'}`}></div>
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                    {policy.requiresApproval ? 'Needs Approval' : 'Auto Approved'}
                                </span>
                            </div>

                            <div className="mb-6">
                                <p className="text-4xl font-black text-primary mb-1">{policy.maxDaysPerYear}</p>
                                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Days per year</p>
                            </div>

                            <div className="flex items-center gap-2 pt-4 border-t border-slate-50 dark:border-slate-700">
                                <button
                                    onClick={() => openEdit(policy)}
                                    className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(policy._id)}
                                    className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm font-bold hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md relative overflow-hidden flex flex-col max-h-[90vh] transition-colors"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="bg-primary px-8 py-4 shrink-0">
                                <h3 className="text-2xl font-black text-white">
                                    {editingId ? 'Edit Policy' : 'New Policy'}
                                </h3>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-4 overflow-y-auto scrollbar-hide">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Leave Type</label>
                                    <input
                                        type="text"
                                        value={formData.leaveType}
                                        onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 transition-colors"
                                        placeholder="Enter leave type name (e.g. Casual Leave)"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Max Days Per Year</label>
                                    <input
                                        type="number"
                                        value={formData.maxDaysPerYear}
                                        onChange={(e) => setFormData({ ...formData, maxDaysPerYear: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none font-bold text-slate-700 dark:text-slate-200 transition-colors"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none font-medium h-24 resize-none text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 transition-colors"
                                        placeholder="Briefly describe this policy..."
                                    />
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl transition-colors">
                                        <input
                                            type="checkbox"
                                            id="isActive"
                                            checked={formData.isActive}
                                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                            className="w-5 h-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800"
                                        />
                                        <label htmlFor="isActive" className="text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">Active Policy</label>
                                    </div>

                                    <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl transition-colors">
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="checkbox"
                                                id="requiresApproval"
                                                checked={formData.requiresApproval}
                                                onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
                                                className="w-5 h-5 rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary dark:bg-slate-800 cursor-pointer"
                                            />
                                            <label htmlFor="requiresApproval" className="text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">Requires Approval</label>
                                        </div>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 ml-8 leading-tight">Whether this leave type requires approval from supervisor/manager</p>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-2.5 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/30 hover:opacity-90 transition-all"
                                    >
                                        Save Policy
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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

export default LeavePolicies;
