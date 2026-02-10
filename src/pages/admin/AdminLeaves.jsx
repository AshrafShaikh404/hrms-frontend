import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
    Lock,
    Settings,
    Database,
    ShieldCheck,
    Info,
    ArrowUpRight,
    Search,
    Zap
} from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';

const AdminLeaves = () => {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchPolicies();
    }, []);

    const fetchPolicies = async () => {
        try {
            setLoading(true);
            const res = await api.get('/leaves/policies');
            if (res.success) setPolicies(res.data);
        } catch (error) {
            toast.error('Failed to load leave vectors');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            setLoading(true);
            const res = await api.get('/leaves/export', { responseType: 'blob' });

            const url = window.URL.createObjectURL(new Blob([res]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Leave_Log_Matrix.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Vector Intelligence Exported');
        } catch (error) {
            toast.error('Export protocol failed');
        } finally {
            setLoading(false);
        }
    };

    const handleBulkLock = () => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Bulk Lock Leaves',
            message: 'Are you sure you want to lock all approved leaves for payroll immutability? This cannot be undone.',
            onConfirm: executeBulkLock
        });
    };

    const executeBulkLock = async () => {
        try {
            setLoading(true);
            const res = await api.patch('/leaves/bulk-lock');
            if (res.success) toast.success('Approved Leaves Locked');
        } catch (error) {
            toast.error('Bulk lock failed');
        } finally {
            setLoading(false);
        }
    };

    const handleResetQuotas = () => {
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Reset Yearly Quotas',
            message: 'Are you sure you want to reset all yearly leave quotas? This is an irreversible action that affects all employees.',
            onConfirm: executeResetQuotas
        });
    };

    const executeResetQuotas = async () => {
        try {
            setLoading(true);
            const res = await api.post('/leaves/reset-quotas');
            if (res.success) toast.success('Quotas Initialized');
        } catch (error) {
            toast.error('Reset protocol failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-8 sm:space-y-12 transition-all duration-300 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-3">
                        <Lock className="text-primary" size={32} /> Leave Core
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">Global policies and administrative overrides</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={handleExport}
                        disabled={loading}
                        className="flex-1 sm:flex-none px-8 py-4 bg-slate-900 dark:bg-primary text-white font-black rounded-2xl hover:bg-black dark:hover:opacity-90 transition-all shadow-xl shadow-slate-200 dark:shadow-primary/20 flex items-center justify-center gap-3 uppercase text-[10px] tracking-widest active:scale-95"
                    >
                        <Database size={16} /> {loading ? 'Processing...' : 'Export Intel'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
                {/* Policy Manager */}
                <div className="lg:col-span-2 space-y-10">
                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden transition-colors">
                        <div className="p-8 border-b border-slate-50 dark:border-slate-700/50 flex flex-col sm:flex-row justify-between items-center bg-slate-50/30 dark:bg-slate-900/30 gap-4">
                            <h3 className="font-black text-slate-900 dark:text-slate-100 uppercase text-[10px] tracking-[0.2em] flex items-center gap-3">
                                <Settings size={14} className="text-primary" /> Active Absence Policies
                            </h3>
                            <button className="text-[10px] font-black text-primary uppercase border-b-2 border-primary/20 hover:opacity-80 transition-colors tracking-widest">Initial New Protocol</button>
                        </div>
                        <div className="p-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {policies.map((policy, i) => (
                                    <div key={i} className="p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl hover:border-primary/20 transition-all group">
                                        <div className="flex justify-between items-start mb-6">
                                            <span className="px-4 py-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl text-[10px] font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest shadow-sm group-hover:scale-105 transition-transform">
                                                {policy.leaveType}
                                            </span>
                                            <div className={`w-3 h-3 rounded-full shadow-sm ${policy.paid ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Yearly Allocation</p>
                                                <p className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">{policy.maxDaysPerYear > 0 ? `${policy.maxDaysPerYear}D` : 'UNLIMITED'}</p>
                                            </div>
                                            <button className="p-4 bg-white dark:bg-slate-900 rounded-2xl text-slate-300 dark:text-slate-600 hover:text-primary dark:hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm">
                                                <Zap size={20} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Integrated Sync Card */}
                    <div className="bg-slate-900 dark:bg-slate-950 rounded-[3rem] p-10 sm:p-14 text-white relative overflow-hidden shadow-2xl transition-colors">
                        <div className="absolute inset-0 opacity-10 pointer-events-none">
                            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary blur-[120px] rounded-full"></div>
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="flex items-center gap-3 text-primary uppercase text-[10px] font-black tracking-[0.3em]">
                                <ShieldCheck size={20} /> Vector Integrity Sync
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Personnel Sync Status: ACTIVE</h2>
                            <p className="text-slate-400 font-medium max-w-xl leading-relaxed text-sm">
                                Authorized leave vectors are automatically synchronized with the attendance engine. Payroll cycles will inherit these balances for compensatory calculation.
                            </p>
                        </div>
                        <Database className="absolute -bottom-10 -right-10 text-white/5" size={240} />
                    </div>
                </div>

                {/* Administrative Terminal */}
                <div className="space-y-8">
                    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm p-8 space-y-6 transition-colors">
                        <h4 className="font-black text-slate-900 dark:text-slate-100 uppercase text-[10px] tracking-[0.2em] mb-6 border-l-4 border-primary pl-4">Admin Terminal</h4>
                        <div className="space-y-4">
                            <button
                                onClick={handleBulkLock}
                                disabled={loading}
                                className="w-full p-6 bg-slate-900 dark:bg-primary text-white rounded-2xl font-black flex items-center justify-between group hover:bg-black dark:hover:opacity-90 transition-all shadow-xl shadow-slate-200 dark:shadow-primary/20 active:scale-[0.98]"
                            >
                                <span className="text-[10px] uppercase tracking-widest">Lock Clearance Vectors</span>
                                <Lock size={18} className="text-white group-hover:rotate-12 transition-all" />
                            </button>
                            <button
                                onClick={handleResetQuotas}
                                disabled={loading}
                                className="w-full p-6 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 rounded-2xl font-black flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                            >
                                <span className="text-[10px] uppercase tracking-widest">Initialize Yearly Quotas</span>
                                <Settings size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-[2.5rem] p-8 border border-amber-100 dark:border-amber-900/30 shadow-sm transition-colors">
                        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black uppercase text-[10px] tracking-widest mb-4">
                            <Info size={16} /> Directive Notice
                        </div>
                        <p className="text-sm font-medium text-amber-900 dark:text-amber-200 leading-relaxed opacity-80">
                            Protocol mutations to leave policies will affect all subsequent requests. Current authorized leaves remain locked under original vector parameters.
                        </p>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={modalConfig.onConfirm}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />
        </div >
    );
};

export default AdminLeaves;
