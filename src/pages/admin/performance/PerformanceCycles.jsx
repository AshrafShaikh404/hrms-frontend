import React, { useState, useEffect } from 'react';
import performanceService from '../../../services/performance.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../../components/common/ConfirmModal';
import { Calendar, Plus, Trash2, Power, PowerOff, Activity, Clock } from 'lucide-react';

const PerformanceCycles = ({ readOnly = false }) => {
    const [cycles, setCycles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newCycle, setNewCycle] = useState({ name: '', startDate: '', endDate: '' });
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        loadCycles();
    }, []);

    const loadCycles = async () => {
        try {
            const data = await performanceService.getAllCycles();
            setCycles(data);
        } catch (error) {
            toast.error('Failed to load cycles');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await performanceService.createCycle(newCycle);
            toast.success('Cycle created');
            closeModal();
            loadCycles();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create');
        }
    };

    const handleStatusChange = (id, status) => {
        setModalConfig({
            isOpen: true,
            type: status === 'Active' ? 'info' : 'warning',
            title: 'Update Cycle Status',
            message: `Are you sure you want to set this performance cycle status to ${status}?`,
            onConfirm: () => executeStatusChange(id, status)
        });
    };

    const executeStatusChange = async (id, status) => {
        try {
            await performanceService.updateCycleStatus(id, status);
            toast.success(`Cycle status updated to ${status}`);
            loadCycles();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Update failed';
            toast.error(errorMsg, {
                duration: 6000,
                style: {
                    maxWidth: '600px'
                }
            });
        }
    };

    const handleDelete = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Delete Performance Cycle',
            message: 'Are you sure you want to delete this cycle? This will delete all goals and pending reviews associated with it for all employees.',
            onConfirm: () => executeDelete(id)
        });
    };

    const executeDelete = async (id) => {
        try {
            await performanceService.deleteCycle(id);
            toast.success('Cycle deleted successfully');
            loadCycles();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Delete failed';
            toast.error(errorMsg, {
                duration: 6000,
                style: {
                    maxWidth: '600px'
                }
            });
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setNewCycle({ name: '', startDate: '', endDate: '' });
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        </div>
    );

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto min-h-screen">
            {/* Premium Header */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-colors">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3">
                        Performance Cycles
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Admin</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage review periods and evaluation windows</p>
                </div>
                {!readOnly && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-6 py-3 bg-[var(--color-primary)] text-white text-sm font-bold rounded-2xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        New Cycle
                    </button>
                )}
            </div>

            {/* Cycles Premium Table */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-all">
                <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/20">
                    <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight uppercase">Active & Past Periods</h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <Activity className="w-3.5 h-3.5" />
                        {cycles.length} Total Cycles
                    </div>
                </div>
                <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Cycle Name</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Duration</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {cycles.map((cycle) => (
                                <tr key={cycle._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary transition-transform group-hover:scale-110">
                                                <Calendar className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                                    {cycle.name}
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-medium lowercase">ID: {cycle._id.slice(-6)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-bold">
                                            <Clock className="w-3.5 h-3.5 opacity-40 text-primary" />
                                            {new Date(cycle.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} -
                                            {new Date(cycle.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-2
                                            ${cycle.status === 'Active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                                                cycle.status === 'Closed' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                                                    'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${cycle.status === 'Active' ? 'bg-green-500 animate-pulse' : cycle.status === 'Closed' ? 'bg-red-500' : 'bg-amber-500'}`} />
                                            {cycle.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {!readOnly && (
                                                <>
                                                    {cycle.status === 'Draft' && (
                                                        <button
                                                            onClick={() => handleStatusChange(cycle._id, 'Active')}
                                                            className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all shadow-sm active:scale-95 border border-transparent hover:border-emerald-100"
                                                            title="Activate Cycle"
                                                        >
                                                            <Power className="w-5 h-5" />
                                                        </button>
                                                    )}
                                                    {cycle.status === 'Active' && (
                                                        <button
                                                            onClick={() => handleStatusChange(cycle._id, 'Closed')}
                                                            className="p-2 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-xl transition-all shadow-sm active:scale-95 border border-transparent hover:border-amber-100"
                                                            title="Close Cycle"
                                                        >
                                                            <PowerOff className="w-5 h-5" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(cycle._id)}
                                                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all shadow-sm active:scale-95 border border-transparent hover:border-red-100"
                                                        title="Delete Cycle"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {cycles.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-10 py-32 text-center text-slate-400 font-bold bg-slate-50/20 dark:bg-slate-900/10 rounded-b-[2.5rem]">
                                        <div className="flex flex-col items-center gap-3">
                                            <Activity className="w-12 h-12 opacity-10" />
                                            <span>No performance cycles found</span>
                                            <p className="text-xs font-medium max-w-[200px] opacity-70">Initialize a new cycle to start evaluations.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Cycle Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-800 transition-colors"
                        >
                            <div className="bg-primary px-8 py-7">
                                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white mb-4">
                                    <Plus className="w-6 h-6" />
                                </div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Create Cycle</h3>
                                <p className="text-white/80 mt-1 text-sm font-medium">Define a new evaluation period</p>
                            </div>

                            <form onSubmit={handleCreate} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Cycle Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Annual Review 2024"
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200"
                                        value={newCycle.name}
                                        onChange={e => setNewCycle({ ...newCycle, name: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Start Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200 color-scheme-dark"
                                            value={newCycle.startDate}
                                            onChange={e => setNewCycle({ ...newCycle, startDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">End Date</label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200 color-scheme-dark"
                                            value={newCycle.endDate}
                                            onChange={e => setNewCycle({ ...newCycle, endDate: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-primary/20 transition-all transform active:scale-95"
                                    >
                                        Initialize Cycle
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

export default PerformanceCycles;
