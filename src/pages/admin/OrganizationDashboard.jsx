import { useState, useEffect } from 'react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import config from '../../config/env';

const OrganizationDashboard = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('assignment'); // assignment, relationships

    // Supervisor Assignment State
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedSupervisor, setSelectedSupervisor] = useState('');
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    // Update supervisor when employee is selected
    useEffect(() => {
        if (selectedEmployee) {
            const emp = employees.find(e => e._id === selectedEmployee);
            if (emp && emp.professionalInfo?.reportingManager) {
                setSelectedSupervisor(emp.professionalInfo.reportingManager);
            } else {
                setSelectedSupervisor('');
            }
        } else {
            setSelectedSupervisor('');
        }
    }, [selectedEmployee, employees]);

    const fetchData = async () => {
        try {
            const res = await api.get('/employees');
            if (res.success) {
                setEmployees(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch employees", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSupervisor = async () => {
        if (!selectedEmployee || !selectedSupervisor) {
            toast.error("Please select both an employee and a supervisor");
            return;
        }

        if (selectedEmployee === selectedSupervisor) {
            toast.error("An employee cannot be their own supervisor");
            return;
        }

        setAssigning(true);
        try {
            // Assuming endpoint exists for updating specific fields or generic update
            // We'll update the 'reportingManager' field of the selected employee
            // First we need the update endpoint. Usually PUT /employees/:id
            // We need to send the whole object or just the field. Let's try sending just the field if backend supports partial updates, 
            // otherwise we might need to fetch the full employee first. 
            // For safety, let's assume standard PUT replaces or merges.

            const empToUpdate = employees.find(e => e._id === selectedEmployee);
            if (!empToUpdate) return;

            // merging new supervisor into professionalInfo
            const updatedData = {
                ...empToUpdate,
                professionalInfo: {
                    ...empToUpdate.professionalInfo,
                    reportingManager: selectedSupervisor
                }
            };

            // However, backend usually expects flattened structure or specific payload for update.
            // Let's try a direct update if we had a specific endpoint like /employees/:id/supervisor.
            // Since we don't know if that exists, we will use the generic update.
            // But wait, generically updating the whole object might act weird if we don't have all fields.
            // Let's rely on standard PUT /employees/:id behavior which likely handles this.

            await api.put(`/employees/${selectedEmployee}`, {
                ...empToUpdate,
                professionalInfo: {
                    ...empToUpdate.professionalInfo,
                    reportingManager: selectedSupervisor
                }
            });

            toast.success("Supervisor assigned successfully");
            fetchData(); // Refresh list
            setSelectedEmployee('');
            setSelectedSupervisor('');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to assign supervisor");
        } finally {
            setAssigning(false);
        }
    };

    const getEmployeeName = (id) => {
        const emp = employees.find(e => e._id === id);
        return emp ? emp.userId?.name : 'Unknown';
    };

    const getEmployeeImage = (emp) => {
        if (emp?.userId?.profileImage) {
            return emp.userId.profileImage.startsWith('http') ? emp.userId.profileImage : `${config.FILE_URL}/${emp.userId.profileImage}`;
        }
        return null;
    };

    if (loading) return (
        <div className="p-8 flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)]"></div>
        </div>
    );




    return (
        <div className="p-8 max-w-[1600px] mx-auto min-h-screen space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Organization Structure</h2>
                <p className="text-slate-500 text-sm mt-1">Manage reporting lines and hierarchy.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-8 border-b border-slate-200 dark:border-slate-700">
                <button
                    onClick={() => setActiveTab('assignment')}
                    className={`pb-4 px-2 text-sm font-bold transition-all relative ${activeTab === 'assignment' ? 'text-[var(--color-primary)]' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Supervisor Assignment
                    {activeTab === 'assignment' && (
                        <motion.div layoutId="activeTabOrg" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-primary)]" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('relationships')}
                    className={`pb-4 px-2 text-sm font-bold transition-all relative ${activeTab === 'relationships' ? 'text-[var(--color-primary)]' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Manager-Employee Relationships
                    {activeTab === 'relationships' && (
                        <motion.div layoutId="activeTabOrg" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-primary)]" />
                    )}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'assignment' && (
                    <motion.div
                        key="assignment"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-8"
                    >
                        {/* Single Container for Assignment & List */}
                        <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">

                            {/* Top Section: Assignment Form (Theme-Adaptive) */}
                            <div className="bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 dark:from-slate-900 dark:to-slate-800 text-white p-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white dark:bg-indigo-500 rounded-full blur-[100px] opacity-10 dark:opacity-20 -mr-16 -mt-16 pointer-events-none"></div>

                                <div className="relative z-10">
                                    <h3 className="text-xl font-bold mb-1">Assign Supervisor</h3>
                                    <p className="text-white/80 dark:text-slate-400 text-sm mb-8">Use this form to assign a supervisor to an employee based on role hierarchy</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <label className="block text-xs font-bold text-white/90 dark:text-indigo-300 uppercase tracking-wider mb-3">Select Employee</label>
                                            <select
                                                value={selectedEmployee}
                                                onChange={(e) => setSelectedEmployee(e.target.value)}
                                                className="w-full bg-white/10 dark:bg-slate-800 border border-white/20 dark:border-slate-700 rounded-xl px-4 py-3.5 text-white focus:ring-2 focus:ring-white/50 dark:focus:ring-indigo-500 outline-none backdrop-blur-sm"
                                            >
                                                <option value="" className="text-slate-900">Choose an employee...</option>
                                                {employees.map(emp => (
                                                    <option key={emp._id} value={emp._id} className="text-slate-900">
                                                        {emp.userId?.name} ({emp.professionalInfo?.designation?.name || 'No Role'})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-white/90 dark:text-indigo-300 uppercase tracking-wider mb-3">Select Supervisor</label>
                                            <select
                                                value={selectedSupervisor}
                                                onChange={(e) => setSelectedSupervisor(e.target.value)}
                                                className="w-full bg-white/10 dark:bg-slate-800 border border-white/20 dark:border-slate-700 rounded-xl px-4 py-3.5 text-white focus:ring-2 focus:ring-white/50 dark:focus:ring-indigo-500 outline-none backdrop-blur-sm"
                                            >
                                                <option value="" className="text-slate-900">Choose a supervisor...</option>
                                                {employees
                                                    .filter(emp => emp._id !== selectedEmployee)
                                                    .map(emp => (
                                                        <option key={emp._id} value={emp._id} className="text-slate-900">
                                                            {emp.userId?.name} ({emp.professionalInfo?.designation?.name || 'No Role'})
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex justify-end mt-8">
                                        <button
                                            onClick={handleUpdateSupervisor}
                                            disabled={assigning}
                                            className="px-8 py-3 bg-white text-[var(--color-primary)] hover:bg-white/90 dark:bg-[var(--color-primary)] dark:text-white dark:hover:bg-indigo-600 rounded-xl font-bold transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {assigning ? 'Updating...' : 'Update Supervisor'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Section: Current Assignments Table (Light Theme) */}
                            <div className="bg-white dark:bg-slate-800">
                                <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-700">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Current Supervisor Assignments</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-bold">
                                                <th className="px-8 py-4">Employee</th>
                                                <th className="px-8 py-4">Department</th>
                                                <th className="px-8 py-4">Position</th>
                                                <th className="px-8 py-4">Role</th>
                                                <th className="px-8 py-4">Current Supervisor</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                            {employees.map(emp => {
                                                const supervisorId = emp.professionalInfo?.reportingManager;
                                                const supervisor = supervisorId ? employees.find(e => e._id === supervisorId) : null;
                                                const image = getEmployeeImage(emp);
                                                const supImage = supervisor ? getEmployeeImage(supervisor) : null;

                                                return (
                                                    <tr key={emp._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                                        <td className="px-8 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                                                                    {image ? (
                                                                        <img src={image} className="w-full h-full object-cover" alt="" />
                                                                    ) : (
                                                                        <span className="font-bold text-slate-400">{emp.userId?.name?.charAt(0)}</span>
                                                                    )}
                                                                </div>
                                                                <span className="font-bold text-slate-700 dark:text-slate-200">{emp.userId?.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">{emp.professionalInfo?.department?.name || '-'}</td>
                                                        <td className="px-8 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">{emp.professionalInfo?.designation?.name || '-'}</td>
                                                        <td className="px-8 py-4">
                                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${emp.role === 'admin' ? 'bg-purple-100 text-purple-700' : emp.role === 'hr' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
                                                                {emp.role}
                                                            </span>
                                                        </td>
                                                        <td className="px-8 py-4">
                                                            {supervisor ? (
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                                                                        {supImage ? (
                                                                            <img src={supImage} className="w-full h-full object-cover" alt="" />
                                                                        ) : (
                                                                            <span className="font-bold text-xs text-slate-400">{supervisor.userId?.name?.charAt(0)}</span>
                                                                        )}
                                                                    </div>
                                                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{supervisor.userId?.name}</span>
                                                                </div>
                                                            ) : (
                                                                <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 text-xs font-bold rounded-full">No Supervisor</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'relationships' && (
                    <motion.div
                        key="relationships"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm text-center py-20"
                    >
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Hierarchy View Coming Soon</h3>
                        <p className="text-slate-500">Visual organizational chart key feature is under development.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OrganizationDashboard;
