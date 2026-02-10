import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';

const DesignationList = ({ readOnly = false }) => {
    const [designations, setDesignations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('rank'); // 'rank' or 'name'

    // Form State
    const [formData, setFormData] = useState({ name: '', code: '', rank: 1, department: '', description: '', status: 'active' });
    const [editingId, setEditingId] = useState(null);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const fetchDesignations = async () => {
        try {
            const response = await api.get('/designations');
            if (response.success) {
                setDesignations(response.data);
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError('Failed to fetch designations');
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            if (response.success) {
                setDepartments(response.data);
            }
        } catch (err) {
            console.error("Fetch depts error:", err);
        }
    };

    useEffect(() => {
        fetchDesignations();
        fetchDepartments();
    }, []);

    const handleDelete = (id) => {
        if (readOnly) return;
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Delete Designation',
            message: 'Are you sure you want to delete this designation? This will affect all employee records utilizing this role.',
            onConfirm: () => executeDelete(id)
        });
    };

    const executeDelete = async (id) => {
        try {
            await api.delete(`/designations/${id}`);
            setDesignations(designations.filter(desig => desig._id !== id));
            toast.success('Designation deleted');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete');
        }
    };

    const handleSubmit = async (e) => {
        if (readOnly) return;
        e.preventDefault();
        try {
            if (editingId) {
                const res = await api.put(`/designations/${editingId}`, formData);
                setDesignations(designations.map(d => d._id === editingId ? res.data : d));
            } else {
                const res = await api.post('/designations', formData);
                setDesignations([...designations, res.data]);
            }
            closeModal();
            fetchDesignations();
            toast.success(`Designation ${editingId ? 'updated' : 'created'}`);
        } catch (err) {
            console.error("Save error:", err);
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const openEdit = (desig) => {
        if (readOnly) return;
        setFormData({
            name: desig.name,
            code: desig.code || '',
            rank: desig.rank || 1,
            department: desig.department?._id || desig.department || '',
            description: desig.description,
            status: desig.status || 'active'
        });
        setEditingId(desig._id);
        setShowModal(true);
    };

    const openAdd = () => {
        if (readOnly) return;
        setFormData({ name: '', code: '', rank: 1, department: '', description: '', status: 'active' });
        setEditingId(null);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setFormData({ name: '', code: '', rank: 1, department: '', description: '', status: 'active' });
        setEditingId(null);
    };

    // Filter Logic
    const filteredDesignations = designations
        .filter(desig => {
            const term = searchTerm.trim().toLowerCase();
            return !term || (
                desig.name.toLowerCase().includes(term) ||
                desig.code?.toLowerCase().includes(term)
            );
        })
        .sort((a, b) => {
            if (sortOrder === 'rank') return (a.rank || 999) - (b.rank || 999);
            return a.name.localeCompare(b.name);
        });


    if (loading) return (
        <div className="p-8 flex justify-center items-center h-[200px]">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
        </div>
    );

    return (
        <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50 dark:bg-slate-900/50 transition-colors duration-300">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Designations</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 transition-colors">Manage job roles, hierarchy ranks, and codes</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    {/* Search Bar */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-primary group-focus-within:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search designations..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2.5 w-full sm:w-64 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium bg-white dark:bg-slate-900 dark:text-slate-200"
                        />
                    </div>

                    {!readOnly && (
                        <button
                            onClick={openAdd}
                            className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Designation
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg transition-colors">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-700 dark:text-red-400 font-medium transition-colors">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence>
                    {filteredDesignations.map((desig) => (
                        <motion.div
                            key={desig._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                            className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 relative group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 transition-colors">{desig.name}</h3>
                                        <div className="flex gap-2">
                                            {desig.code && (
                                                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded uppercase tracking-wider transition-colors">
                                                    {desig.code}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg transition-colors">
                                            Rank {desig.rank}
                                        </span>
                                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg transition-colors">
                                            {desig.department?.name || 'No Department'}
                                        </span>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${desig.status === 'active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                                    {desig.status}
                                </span>
                            </div>

                            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3 transition-colors">
                                {desig.description || "No description provided."}
                            </p>

                            {!readOnly && (
                                <div className="flex items-center gap-2 pt-4 border-t border-slate-50 dark:border-slate-800 transition-colors">
                                    <button
                                        onClick={() => openEdit(desig)}
                                        className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(desig._id)}
                                        className="px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg text-sm font-bold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors group/delete"
                                    >
                                        <svg className="w-5 h-5 group-hover/delete:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredDesignations.length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 mt-6 transition-colors">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                        <svg className="w-8 h-8 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white transition-colors">No designations found</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 transition-colors">Try adjusting your search or add a new designation.</p>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {showModal && !readOnly && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm transition-colors"
                            onClick={closeModal}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden transition-colors border border-white/20"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="bg-primary px-8 py-6 transition-colors">
                                <h3 className="text-2xl font-black text-white">
                                    {editingId ? 'Edit Designation' : 'New Designation'}
                                </h3>
                                <p className="text-white/80 mt-1 text-sm font-medium transition-colors">
                                    {editingId ? 'Update role details and hierarchy' : 'Create a new job title'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-5 bg-white dark:bg-slate-800 transition-colors">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Job Position Title <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => {
                                                const name = e.target.value;
                                                // Auto-generate code from name if adding new
                                                const code = name.length > 3 ? name.substring(0, 3).toUpperCase() + '-' + Math.floor(Math.random() * 1000) : formData.code;
                                                setFormData({ ...formData, name, code: !editingId ? code : formData.code });
                                            }}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-white"
                                            placeholder="e.g. Senior Developer"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Department <span className="text-red-500">*</span></label>
                                        <select
                                            value={formData.department}
                                            onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-medium dark:text-white"
                                            required
                                        >
                                            <option value="" className="dark:bg-slate-900">Select Department</option>
                                            {departments.map(dept => (
                                                <option key={dept._id} value={dept._id} className="dark:bg-slate-900">{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-medium min-h-[100px] resize-none dark:text-white"
                                        placeholder="Briefly describe the role responsibilities..."
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-4 bg-white dark:bg-slate-800 transition-colors">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-bold"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-primary/20 transition-all transform active:scale-95"
                                    >
                                        Save Designation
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

export default DesignationList;
