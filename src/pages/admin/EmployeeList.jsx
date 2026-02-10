import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import config from '../../config/env';
import ConfirmModal from '../../components/common/ConfirmModal';
import Modal from '../../components/common/Modal';
import EmployeeProfile from './EmployeeProfile';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [departments, setDepartments] = useState([]);
    const [filterDept, setFilterDept] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [activeMenu, setActiveMenu] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [previewEmployeeId, setPreviewEmployeeId] = useState(null);
    const menuRef = useRef(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setActiveMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const response = await api.get('/employees');
            if (response.success) {
                setEmployees(response.data);
            }
        } catch (err) {
            setError('Failed to fetch employees');
            console.error(err);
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
            console.error(err);
        }
    };

    const handleDeleteClick = (empId, empName) => {
        setDeleteTarget({ id: empId, name: empName });
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        const { id, name } = deleteTarget;
        try {
            const res = await api.delete(`/employees/${id}`);
            if (res.success) {
                toast.success('Employee disabled successfully');
                fetchEmployees();
            }
        } catch (error) {
            toast.error('Failed to delete employee');
            console.error(error);
        }
    };

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
    }, []);

    const filteredEmployees = employees.filter(emp => {
        const term = searchTerm.trim().toLowerCase();
        const matchesSearch = !term || (
            emp.userId?.name?.toLowerCase().includes(term) ||
            emp.employeeId?.toLowerCase().includes(term) ||
            emp.userId?.email?.toLowerCase().includes(term)
        );
        const matchesDept = filterDept ? emp.professionalInfo?.department?._id === filterDept : true;
        const matchesRole = filterRole ? emp.userId?.role === filterRole : true;
        const matchesStatus = filterStatus ? emp.status === filterStatus : true;

        return matchesSearch && matchesDept && matchesRole && matchesStatus;
    });


    const getStatusColor = (status) => {
        switch (status) {
            case 'Active': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
            case 'Inactive': return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
            case 'On Leave': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
            case 'Terminated': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
            default: return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-slate-50 dark:bg-slate-900/50 min-h-screen transition-colors duration-300">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">Employees</h2>
                    <p className="text-gray-500 dark:text-slate-400 text-sm mt-1 transition-colors">Manage all organization staff members from here.</p>
                </div>
                <Link
                    to="/admin/employees/add"
                    className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 hover:bg-primary-dark hover:scale-[1.02] active:scale-95"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Add Employee
                </Link>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r text-red-700 dark:text-red-400 text-sm transition-colors">
                    {error}
                </div>
            )}

            {/* Filters Section */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-5 transition-colors">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6 m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm outline-none dark:text-slate-200 transition-colors"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="block w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm outline-none dark:text-slate-200 transition-colors shadow-sm"
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept._id} value={dept._id} className="dark:bg-slate-800">{dept.name}</option>
                        ))}
                    </select>

                    <select
                        className="block w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm outline-none dark:text-slate-200 transition-colors shadow-sm"
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="employee" className="dark:bg-slate-800">Employee</option>
                        <option value="hr" className="dark:bg-slate-800">HR</option>
                        <option value="admin" className="dark:bg-slate-800">Admin</option>
                    </select>

                    <select
                        className="block w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm outline-none dark:text-slate-200 transition-colors shadow-sm"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="Active" className="dark:bg-slate-800">Active</option>
                        <option value="Inactive" className="dark:bg-slate-800">Inactive</option>
                        <option value="On Leave" className="dark:bg-slate-800">On Leave</option>
                        <option value="Terminated" className="dark:bg-slate-800">Terminated</option>
                    </select>
                </div>
            </div>

            {/* Cards Grid Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredEmployees.map((emp) => (
                    <div key={emp._id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 flex flex-col hover:shadow-md transition-all group relative overflow-hidden">
                        {/* Header with Avatar & Menu */}
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-slate-50 dark:border-slate-700 shadow-sm ring-2 ring-transparent group-hover:ring-primary transition-all">
                                    {emp.userId?.profileImage ? (
                                        <img
                                            className="w-full h-full object-cover"
                                            src={emp.userId.profileImage.startsWith('http') ? emp.userId.profileImage : `${config.FILE_URL}/${emp.userId.profileImage}`}
                                            alt=""
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = `https://ui-avatars.com/api/?name=${emp.userId?.name}&background=random`;
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl uppercase transition-colors">
                                            {emp.userId?.name?.charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{emp.userId?.name}</h3>
                                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider transition-colors">{emp.professionalInfo?.designation?.name || 'Employee'}</p>
                                </div>
                            </div>
                            <div className="relative">
                                <button
                                    onClick={() => setActiveMenu(activeMenu === emp._id ? null : emp._id)}
                                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" /></svg>
                                </button>

                                {activeMenu === emp._id && (
                                    <div ref={menuRef} className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-50 overflow-hidden">
                                        <button
                                            onClick={() => setPreviewEmployeeId(emp._id)}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(emp._id, emp.userId?.name)}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Bio/Info - Placeholder since not in DB */}
                        <div className="mb-6 flex-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                {emp.professionalInfo?.department?.name} professional with a dedication to organizational excellence and team collaboration.
                            </p>
                        </div>

                        {/* Details Grid */}
                        <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-700/50">
                            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                                <div className="p-1.5 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                </div>
                                <span className="text-xs font-medium truncate">Department: <span className="text-slate-900 dark:text-slate-200">{emp.professionalInfo?.department?.name || 'N/A'}</span></span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                                <div className="p-1.5 bg-slate-50 dark:bg-slate-700 rounded-lg transition-colors">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                                <a href={`mailto:${emp.userId?.email}`} className="text-xs font-medium truncate hover:text-primary transition-colors">{emp.userId?.email}</a>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                                <div className="p-1.5 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                </div>
                                <span className="text-xs font-medium truncate">{emp.personalInfo?.phone || 'N/A'}</span>
                            </div>
                        </div>

                        {/* Footer Section */}
                        <div className="mt-6 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30 -mx-6 -mb-6 px-6 py-4 border-t border-slate-100 dark:border-slate-700/50">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hired</span>
                                <span className="text-[11px] font-black text-slate-600 dark:text-slate-400">{emp.professionalInfo?.joiningDate ? new Date(emp.professionalInfo.joiningDate).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${getStatusColor(emp.status)}`}>
                                    {emp.status}
                                </span>
                                <button
                                    onClick={() => setPreviewEmployeeId(emp._id)}
                                    className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider rounded-lg hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
                                >
                                    Preview
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredEmployees.length === 0 && (
                    <div className="col-span-full bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border-2 border-dashed border-slate-100 dark:border-slate-700">
                        <div className="bg-slate-100 dark:bg-slate-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Employees Found</h3>
                        <p className="text-slate-500 dark:text-slate-400">Try adjusting your filters or search terms.</p>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                title="Disable Employee"
                message={`Are you sure you want to delete ${deleteTarget?.name}? This will disable their account and restrict system access.`}
                confirmText="Yes, Disable"
                cancelText="Keep Employee"
                type="danger"
            />

            {/* Preview Modal */}
            <Modal
                isOpen={!!previewEmployeeId}
                onClose={() => {
                    setPreviewEmployeeId(null);
                    fetchEmployees(); // Refresh employee list to show updated data
                }}
                title="Employee Preview"
            >
                {previewEmployeeId && (
                    <EmployeeProfile overrideId={previewEmployeeId} />
                )}
            </Modal>
        </div >
    );
};

export default EmployeeList;
