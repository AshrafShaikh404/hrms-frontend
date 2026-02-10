import React, { useState, useEffect } from 'react';
import performanceService from '../../../services/performance.service';
import departmentService from '../../../services/department.service';
import toast from 'react-hot-toast';
import {
    Plus,
    Target,
    Layers,
    Trophy,
    Users,
    Calendar,
    Settings2,
    ArrowRight,
    Search,
    Filter,
    X,
    CheckCircle2,
    Info,
    AlertCircle,
    ChevronDown,
    LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../../components/common/ConfirmModal';

const KPIConfig = () => {
    const [cycles, setCycles] = useState([]);
    const [selectedCycle, setSelectedCycle] = useState(null);
    const [goals, setGoals] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingGoal, setEditingGoal] = useState(null);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const [newGoal, setNewGoal] = useState({
        title: '',
        description: '',
        category: 'Technical',
        weightage: 10,
        assignedToModel: 'Department',
        assignedTo: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (selectedCycle?._id) {
            loadGoals(selectedCycle._id);
        }
    }, [selectedCycle]);

    const loadData = async () => {
        try {
            const [cyclesData, deptsData] = await Promise.all([
                performanceService.getAllCycles(),
                departmentService.getAllDepartments()
            ]);
            setCycles(cyclesData);
            setDepartments(deptsData);
            if (cyclesData.length > 0) {
                const active = cyclesData.find(c => c.status === 'Active') || cyclesData[0];
                setSelectedCycle(active);
            }
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const loadGoals = async (cycleId) => {
        try {
            const data = await performanceService.getDeptGoals(cycleId);
            setGoals(data.filter(g => g.assignedToModel === 'Department'));
        } catch (error) {
            toast.error('Failed to load KPIs');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            if (editingGoal) {
                await performanceService.updateGoal(editingGoal._id, {
                    ...newGoal,
                    cycleId: selectedCycle._id
                });
                toast.success('KPI updated successfully');
            } else {
                await performanceService.createGoal({
                    ...newGoal,
                    cycleId: selectedCycle._id
                });
                toast.success('KPI added successfully');
            }
            setShowModal(false);
            setEditingGoal(null);
            setNewGoal({ title: '', description: '', category: 'Technical', weightage: 10, assignedToModel: 'Department', assignedTo: '' });
            loadGoals(selectedCycle._id);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error saving KPI');
        }
    };

    const handleEdit = (goal) => {
        setEditingGoal(goal);
        setNewGoal({
            title: goal.title,
            description: goal.description,
            category: goal.category,
            weightage: goal.weightage,
            assignedToModel: goal.assignedToModel,
            assignedTo: goal.assignedTo?._id || goal.assignedTo
        });
        setShowModal(true);
    };

    const handleDelete = (goalId) => {
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Delete KPI',
            message: 'Are you sure you want to delete this KPI? This will remove the metric from performance tracking for all assigned employees.',
            onConfirm: () => executeDelete(goalId)
        });
    };

    const executeDelete = async (goalId) => {
        try {
            await performanceService.deleteGoal(goalId);
            toast.success('KPI deleted successfully');
            loadGoals(selectedCycle._id);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deleting KPI');
        }
    };

    const filteredGoals = goals.filter(g => {
        const term = searchTerm.trim().toLowerCase();
        return !term || (
            g.title.toLowerCase().includes(term) ||
            g.assignedTo?.name?.toLowerCase().includes(term)
        );
    });


    const deptWeightTotals = goals.reduce((acc, g) => {
        const deptId = g.assignedTo?._id;
        const deptName = g.assignedTo?.name || 'Unknown';
        if (!acc[deptId]) acc[deptId] = { name: deptName, total: 0 };
        acc[deptId].total += g.weightage;
        return acc;
    }, {});

    const weightageErrors = Object.values(deptWeightTotals).filter(d => d.total !== 100);
    const isEditable = selectedCycle?.status !== 'Closed';

    const getCategoryStyles = (cat) => {
        switch (cat) {
            case 'Technical': return 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
            case 'Behavioral': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
            case 'Leadership': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
            default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto min-h-screen">
            {/* Premium Header */}
            <div className="bg-white dark:bg-slate-900 px-8 py-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-colors">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight dark:text-white flex items-center gap-3">
                        KPI Configuration
                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] rounded-full uppercase tracking-widest font-bold">Strategy</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Define and scale departmental performance indicators</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <select
                            className="pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-300 outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-primary/20 transition-all hover:bg-white dark:hover:bg-slate-750"
                            value={selectedCycle?._id || ''}
                            onChange={(e) => {
                                const cycle = cycles.find(c => c._id === e.target.value);
                                setSelectedCycle(cycle);
                            }}
                        >
                            {cycles.map(c => (
                                <option key={c._id} value={c._id}>
                                    {c.name} ({c.status})
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                            <ChevronDown className="w-4 h-4" />
                        </div>
                    </div>
                    {isEditable && (
                        <button
                            onClick={() => {
                                setEditingGoal(null);
                                setNewGoal({ title: '', description: '', category: 'Technical', weightage: 10, assignedToModel: 'Department', assignedTo: '' });
                                setShowModal(true);
                            }}
                            className="px-6 py-3 bg-[var(--color-primary)] text-white text-sm font-bold rounded-2xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 active:scale-95"
                        >
                            <Plus className="w-5 h-5" />
                            Define KPI
                        </button>
                    )}
                </div>
            </div>

            {/* Weightage Warning Strip */}
            <AnimatePresence>
                {weightageErrors.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 px-6 py-4 rounded-[1.5rem] flex items-center gap-4 text-amber-800 dark:text-amber-400 shadow-sm"
                    >
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <div className="text-sm font-bold leading-tight">
                            <span className="uppercase tracking-widest text-[10px] block opacity-70 mb-0.5">Configuration Alert</span>
                            Department totals must equal 100%: {weightageErrors.map(d => `${d.name} (${d.total}%)`).join(', ')}
                        </div>
                    </motion.div>
                )}
                {weightageErrors.length === 0 && goals.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 px-6 py-4 rounded-[1.5rem] flex items-center gap-4 text-emerald-800 dark:text-emerald-400 shadow-sm"
                    >
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <div className="text-sm font-bold leading-tight uppercase tracking-widest text-[10px]">
                            All department metrics are balanced (100%)
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search KPIs by title or department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] pl-16 pr-8 py-5 text-sm font-bold text-slate-700 dark:text-slate-200 outline-none shadow-sm focus:ring-4 focus:ring-primary/5 transition-all"
                    />
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredGoals.map((goal, idx) => (
                        <motion.div
                            layout
                            key={goal._id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: idx * 0.03 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border ${getCategoryStyles(goal.category)}`}>
                                        {goal.category}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Weight</div>
                                        <div className="text-2xl font-black text-primary">{goal.weightage}%</div>
                                    </div>
                                </div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white leading-tight mb-3 group-hover:text-primary transition-colors">
                                    {goal.title}
                                </h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium line-clamp-3 mb-8">
                                    {goal.description || "System generated metric to track performance consistency across departments."}
                                </p>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-center gap-3 py-4 border-t border-slate-50 dark:border-slate-800/50">
                                    <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                                        <Layers className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Deployment</p>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{goal.assignedTo?.name || 'All Departments'}</p>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    {isEditable ? (
                                        <button
                                            onClick={() => handleEdit(goal)}
                                            className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-primary hover:text-white text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm active:scale-95 flex items-center gap-2"
                                        >
                                            <Settings2 className="w-3.5 h-3.5" />
                                            Update
                                        </button>
                                    ) : (
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Locked
                                        </span>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredGoals.length === 0 && (
                    <div className="col-span-full py-32 bg-slate-50/50 dark:bg-slate-900/20 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-4 transition-colors">
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-full shadow-sm text-slate-300 dark:text-slate-700">
                            <Plus className="w-12 h-12" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">No KPIs Found</h3>
                            <p className="text-slate-400 dark:text-slate-500 font-medium max-w-[280px]">Adjust your search filters or define a new KPI for the {selectedCycle?.name} period.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* KPI Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 dark:border-slate-800 transition-colors"
                        >
                            <div className="bg-primary px-8 py-7 relative">
                                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white mb-4">
                                    <Target className="w-6 h-6" />
                                </div>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">{editingGoal ? 'Update KPI' : 'Define KPI'}</h3>
                                <p className="text-white/80 mt-1 text-sm font-medium">Strategic performance metric configuration</p>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="absolute top-8 right-8 p-2 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-all"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleCreate} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">KPI Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200"
                                        value={newGoal.title}
                                        onChange={e => setNewGoal({ ...newGoal, title: e.target.value })}
                                        placeholder="e.g. Sales Growth Index"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Description</label>
                                    <textarea
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-medium min-h-[100px] resize-none dark:text-slate-200"
                                        value={newGoal.description}
                                        onChange={e => setNewGoal({ ...newGoal, description: e.target.value })}
                                        placeholder="Define the metrics for measurement..."
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Category</label>
                                        <select
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200 appearance-none cursor-pointer"
                                            value={newGoal.category}
                                            onChange={e => setNewGoal({ ...newGoal, category: e.target.value })}
                                        >
                                            <option value="Technical">Technical</option>
                                            <option value="Behavioral">Behavioral</option>
                                            <option value="Leadership">Leadership</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Weight (%)</label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            max="100"
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200"
                                            value={newGoal.weightage}
                                            onChange={e => setNewGoal({ ...newGoal, weightage: Number(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Target Department</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all font-bold dark:text-slate-200 appearance-none cursor-pointer"
                                        required
                                        value={newGoal.assignedTo}
                                        onChange={e => setNewGoal({ ...newGoal, assignedTo: e.target.value })}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </select>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-primary/20 transition-all transform active:scale-95 flex items-center gap-2"
                                    >
                                        {editingGoal ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                        {editingGoal ? 'Update KPI' : 'Save KPI'}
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

export default KPIConfig;
