import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';

const DepartmentList = ({ readOnly = false }) => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc' by rank/name

    // Additional Form State
    const [employees, setEmployees] = useState([]);

    // Form State
    const [formData, setFormData] = useState({ name: '', code: '', location: '', description: '', status: 'active', parentDepartment: '', manager: '' });
    const [editingId, setEditingId] = useState(null);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            if (response.success) {
                setDepartments(response.data);
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError('Failed to fetch departments');
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/employees');
            if (response.success) {
                setEmployees(response.data);
            }
        } catch (err) {
            console.error("Fetch employees error:", err);
        }
    };

    useEffect(() => {
        fetchDepartments();
        fetchEmployees();
    }, []);

    const handleDelete = (id) => {
        if (readOnly) return;
        setModalConfig({
            isOpen: true,
            type: 'danger',
            title: 'Delete Department',
            message: 'Are you sure you want to delete this department? This action will affect all employees assigned to this unit.',
            onConfirm: () => executeDelete(id)
        });
    };

    const executeDelete = async (id) => {
        try {
            await api.delete(`/departments/${id}`);
            setDepartments(departments.filter(dept => dept._id !== id));
            toast.success('Department deleted');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete');
        }
    };

    const handleSubmit = async (e) => {
        if (readOnly) return;
        e.preventDefault();
        try {
            if (editingId) {
                const res = await api.put(`/departments/${editingId}`, formData);
                setDepartments(departments.map(d => d._id === editingId ? res.data : d));
            } else {
                const res = await api.post('/departments', formData);
                setDepartments([...departments, res.data]);
            }
            closeModal();
            fetchDepartments();
            toast.success(`Department ${editingId ? 'updated' : 'created'}`);
        } catch (err) {
            console.error("Save error:", err);
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const openEdit = (dept) => {
        if (readOnly) return;
        setFormData({
            name: dept.name,
            code: dept.code || '',
            location: dept.location || '',
            description: dept.description,
            status: dept.status || 'active'
        });
        setEditingId(dept._id);
        setShowModal(true);
    };

    const openAdd = () => {
        if (readOnly) return;
        setFormData({ name: '', code: '', location: '', description: '', status: 'active' });
        setEditingId(null);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setFormData({ name: '', code: '', location: '', description: '', status: 'active' });
        setEditingId(null);
    };

    // Filter Logic
    const filteredDepartments = departments
        .filter(dept => {
            const term = searchTerm.trim().toLowerCase();
            return !term || (
                dept.name.toLowerCase().includes(term) ||
                dept.code?.toLowerCase().includes(term) ||
                dept.location?.toLowerCase().includes(term)
            );
        })
        .sort((a, b) => {
            if (sortOrder === 'asc') return a.name.localeCompare(b.name);
            return b.name.localeCompare(a.name);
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
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Departments</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 transition-colors">Manage organizational structure and locations</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    {/* Search Bar */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-primary/70 group-focus-within:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search departments..."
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
                            Add Department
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
                    {filteredDepartments.map((dept) => (
                        <motion.div
                            key={dept._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                            className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 relative group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 transition-colors">{dept.name}</h3>
                                        {dept.code && (
                                            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded uppercase tracking-wider transition-colors">
                                                {dept.code}
                                            </span>
                                        )}
                                    </div>
                                    {dept.location && (
                                        <div className="flex items-center gap-1.5 mt-1 text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {dept.location}
                                        </div>
                                    )}
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${dept.status === 'active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                                    {dept.status}
                                </span>
                            </div>

                            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3 transition-colors">
                                {dept.description || "No description provided."}
                            </p>

                            {!readOnly && (
                                <div className="flex items-center gap-2 pt-4 border-t border-slate-50 dark:border-slate-800 transition-colors">
                                    <button
                                        onClick={() => openEdit(dept)}
                                        className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(dept._id)}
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

            {filteredDepartments.length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 mt-6 transition-colors">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                        <svg className="w-8 h-8 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white transition-colors">No departments found</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 transition-colors">Try adjusting your search or add a new department.</p>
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
                            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden border border-white/20 transition-colors"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="bg-primary px-8 py-6 transition-colors">
                                <h3 className="text-2xl font-black text-white">
                                    {editingId ? 'Edit Department' : 'New Department'}
                                </h3>
                                <p className="text-white/80 mt-1 text-sm font-medium transition-colors">
                                    {editingId ? 'Update department details and settings' : 'Create a new organizational unit'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto bg-white dark:bg-slate-800 transition-colors">
                                <div className="space-y-5">
                                    <div className="grid grid-cols-2 gap-5">
                                        <div className="space-y-2 col-span-2">
                                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Department Name <span className="text-red-500">*</span></label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => {
                                                    const name = e.target.value;
                                                    // Only auto-gen if code is empty or matches previous auto-gen pattern to allow manual override
                                                    setFormData({ ...formData, name });
                                                }}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-slate-200"
                                                placeholder="e.g. Engineering"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Dept Code</label>
                                            <input
                                                type="text"
                                                value={formData.code}
                                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-bold uppercase dark:text-slate-200"
                                                placeholder="e.g. ENG"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Location</label>
                                            <input
                                                type="text"
                                                value={formData.location}
                                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-slate-200"
                                                placeholder="e.g. Building A"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Description</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows="3"
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium resize-none dark:text-slate-200"
                                            placeholder="Brief description of the department's role and responsibilities..."
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Parent Department</label>
                                        <select
                                            value={formData.parentDepartment}
                                            onChange={(e) => setFormData({ ...formData, parentDepartment: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-slate-200"
                                        >
                                            <option value="" className="dark:bg-slate-900">None (Top Level)</option>
                                            {departments.filter(d => d._id !== editingId).map(dept => (
                                                <option key={dept._id} value={dept._id} className="dark:bg-slate-900">{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Department Manager</label>
                                        <select
                                            value={formData.manager}
                                            onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-slate-200"
                                        >
                                            <option value="" className="dark:bg-slate-900">Select Manager</option>
                                            {employees.map(emp => (
                                                <option key={emp._id} value={emp._id} className="dark:bg-slate-900">{emp.userId?.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">Status</label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all font-medium dark:text-slate-200"
                                        >
                                            <option value="active" className="dark:bg-slate-900">Active</option>
                                            <option value="inactive" className="dark:bg-slate-900">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 bg-white dark:bg-slate-800 transition-colors">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:opacity-90 shadow-lg shadow-primary/20 transition-all transform active:scale-95"
                                    >
                                        Save Department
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

export default DepartmentList;
