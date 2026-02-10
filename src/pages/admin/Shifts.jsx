import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';
import {
    Clock,
    Plus,
    Edit2,
    Trash2,
    Save,
    X,
    Sun,
    Moon,
    Coffee
} from 'lucide-react';

const Shifts = () => {
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentShift, setCurrentShift] = useState({
        name: '',
        startTime: '',
        endTime: '',
        workDays: []
    });
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/shifts');
            if (res.success) setShifts(res.data);
        } catch (error) {
            toast.error('Failed to load shift protocols');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (currentShift._id) {
                await api.put(`/shifts/${currentShift._id}`, currentShift);
                toast.success('Shift Protocol Updated');
            } else {
                await api.post('/shifts', currentShift);
                toast.success('New Shift Vector Initialized');
            }
            setIsModalOpen(false);
            fetchShifts();
            resetForm();
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    const handleDelete = (id) => {
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Terminate Shift Protocol',
            message: 'Are you sure you want to terminate this shift protocol? This will affect attendance scheduling for all linked employees.',
            onConfirm: () => executeDelete(id)
        });
    };

    const executeDelete = async (id) => {
        try {
            await api.delete(`/shifts/${id}`);
            toast.success('Shift Terminated');
            fetchShifts();
        } catch (error) {
            toast.error('Termination failed');
        }
    };

    const resetForm = () => {
        setCurrentShift({ name: '', startTime: '', endTime: '', workDays: [] });
    };

    const toggleDay = (day) => {
        const days = currentShift.workDays.includes(day)
            ? currentShift.workDays.filter(d => d !== day)
            : [...currentShift.workDays, day];
        setCurrentShift({ ...currentShift, workDays: days });
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                        Shift Management
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Configure and manage employee work shifts</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="w-full md:w-auto px-8 py-4 bg-primary text-white font-black rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-primary/20 uppercase text-[10px] tracking-widest active:scale-95 flex items-center justify-center gap-2"
                >
                    <Plus size={16} /> Initialize Shift
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shifts.map((shift) => (
                    <div key={shift._id} className="bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm p-8 space-y-6 group hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
                        <div className="flex justify-between items-start relative z-10">
                            <div>
                                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight">{shift.name}</h3>
                                <div className="flex items-center gap-2 mt-2 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-widest">
                                    <Clock size={14} />
                                    {shift.startTime} - {shift.endTime}
                                </div>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => { setCurrentShift(shift); setIsModalOpen(true); }}
                                    className="p-3 bg-slate-50 dark:bg-slate-900 text-primary rounded-2xl hover:bg-primary/10 transition-colors"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(shift._id)}
                                    className="p-3 bg-slate-50 dark:bg-slate-900 text-red-600 rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/50 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Interactive Day Visualizer */}
                        <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl relative z-10 transition-colors">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                                <div key={day} className="flex flex-col items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${shift.workDays.includes(day) ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                                    <span className={`text-[9px] font-black uppercase ${shift.workDays.includes(day) ? 'text-slate-900 dark:text-slate-100' : 'text-slate-300 dark:text-slate-600'}`}>{day.charAt(0)}</span>
                                </div>
                            ))}
                        </div>

                        {/* Decoration */}
                        <div className="absolute -bottom-12 -right-12 text-slate-100 dark:text-slate-700 opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-700">
                            <Clock size={140} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Shift Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-300 transition-colors"
                    >
                        <div className="bg-primary px-8 py-7 relative">
                            <h3 className="text-2xl font-black text-white tracking-tight">
                                {currentShift._id ? 'Edit Shift' : 'New Shift'}
                            </h3>
                            <p className="text-white/80 mt-1 text-sm font-medium">
                                Configure work hours and active days
                            </p>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-7 right-8 text-white/50 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Shift Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    placeholder="e.g. Morning Shift"
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600"
                                    value={currentShift.name}
                                    onChange={(e) => setCurrentShift({ ...currentShift, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Start Time <span className="text-red-500">*</span></label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium text-slate-700 dark:text-slate-200"
                                        value={currentShift.startTime}
                                        onChange={(e) => setCurrentShift({ ...currentShift, startTime: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">End Time <span className="text-red-500">*</span></label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[var(--color-primary)]/50 focus:border-[var(--color-primary)] outline-none transition-all font-medium"
                                        value={currentShift.endTime}
                                        onChange={(e) => setCurrentShift({ ...currentShift, endTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Working Days <span className="text-red-500">*</span></label>
                                <div className="flex flex-wrap gap-2">
                                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => toggleDay(day)}
                                            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${currentShift.workDays.includes(day)
                                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                                : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-600'
                                                }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-600 transition-all font-sans"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-primary/20 transition-all transform active:scale-95 font-sans"
                                >
                                    {currentShift._id ? 'Update Shift' : 'Save Shift'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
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

export default Shifts;
