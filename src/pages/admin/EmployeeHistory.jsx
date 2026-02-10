import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import config from '../../config/env';
import { motion } from 'framer-motion';

const EmployeeHistory = () => {
    const [employees, setEmployees] = useState([]);
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            if (res.success) {
                setEmployees(res.data);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchHistory = async (empId) => {
        setLoading(true);
        try {
            const res = await api.get(`/employees/${empId}/history`);
            if (res.success) {
                setHistory(res.data);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
            setHistory([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (emp) => {
        setSelectedEmp(emp);
        setSearchTerm(emp.userId?.name || '');
        setShowDropdown(false);
        fetchHistory(emp._id);
    };

    const filteredEmployees = employees.filter(emp => {
        const term = searchTerm.trim().toLowerCase();
        return !term || (
            emp.userId?.name?.toLowerCase().includes(term) ||
            emp.employeeId?.toLowerCase().includes(term)
        );
    });


    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getIcon = (action) => {
        switch (action) {
            case 'HIRED':
                return (
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    </div>
                );
            case 'PROFILE_UPDATE':
                return (
                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    </div>
                );
            case 'RECORD_CREATED':
                return (
                    <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                );
            default:
                return (
                    <div className="w-8 h-8 rounded-full bg-slate-500 flex items-center justify-center text-white">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                );
        }
    };

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 min-h-screen">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Employee History</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Track employment milestones and historical records.</p>
                </div>
                <Link
                    to="/admin/employees"
                    className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-5 py-2.5 rounded-lg font-medium transition-colors hover:bg-[var(--color-primary)] hover:text-white shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Employees
                </Link>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left Panel: Search & Selection */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 sticky top-6">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3 block">Find Employee</label>
                        <div className="relative mb-2">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6 m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name or ID..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setShowDropdown(true);
                                }}
                                onFocus={() => setShowDropdown(true)}
                                className="block w-full pl-12 pr-10 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent text-sm outline-none dark:text-white transition-all font-medium"
                            />
                            {searchTerm && (
                                <button onClick={() => { setSearchTerm(''); setSelectedEmp(null); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-slate-400 font-medium ml-1">Search an Employee to view their timeline</p>

                        {showDropdown && searchTerm && (
                            <div className="absolute z-50 left-6 right-6 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 max-h-60 overflow-y-auto overflow-x-hidden">
                                {filteredEmployees.length > 0 ? (
                                    filteredEmployees.map(emp => (
                                        <button
                                            key={emp._id}
                                            onClick={() => handleSelect(emp)}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-left transition-colors border-b border-slate-50 dark:border-slate-700/30 last:border-0"
                                        >
                                            <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center font-bold text-[var(--color-primary)] text-sm">
                                                {emp.userId?.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{emp.userId?.name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{emp.professionalInfo?.designation?.name}</div>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="px-4 py-4 text-center">
                                        <span className="text-sm text-slate-400 font-bold italic">No results found</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedEmp && (
                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-4 duration-500">
                                <div className="text-center">
                                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-50 dark:border-slate-700 mx-auto shadow-lg mb-4">
                                        {selectedEmp.userId?.profileImage ? (
                                            <img
                                                src={selectedEmp.userId.profileImage.startsWith('http') ? selectedEmp.userId.profileImage : `${config.FILE_URL}/${selectedEmp.userId.profileImage}`}
                                                className="w-full h-full object-cover"
                                                alt=""
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-[var(--color-primary)] text-white flex items-center justify-center text-4xl font-black">
                                                {selectedEmp.userId?.name?.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <h2 className="text-xl font-black text-slate-900 dark:text-white capitalize">{selectedEmp.userId?.name}</h2>

                                    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700">
                                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{selectedEmp.professionalInfo?.designation?.name}</span>
                                    </div>

                                    <div className="mt-6 grid grid-cols-2 gap-2 text-center">
                                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                            <div className="text-[10px] uppercase font-bold text-slate-400">Department</div>
                                            <div className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1 truncate">{selectedEmp.professionalInfo?.department?.name || '-'}</div>
                                        </div>
                                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                            <div className="text-[10px] uppercase font-bold text-slate-400">Joined</div>
                                            <div className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">{new Date(selectedEmp.professionalInfo?.joiningDate).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Timeline or Empty State */}
                <div className="lg:col-span-8">
                    {selectedEmp ? (
                        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-slate-700 min-h-[600px]">
                            <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-100 dark:border-slate-700">
                                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Professional Timeline</h3>
                            </div>

                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <div className="w-10 h-10 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
                                    <span className="text-xs text-slate-400 font-black uppercase tracking-[0.2em]">Loading History...</span>
                                </div>
                            ) : history.length > 0 ? (
                                <div className="relative pl-12 space-y-12">
                                    {/* Continuous Vertical Line */}
                                    <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-700/50"></div>

                                    {history.map((event, index) => (
                                        <motion.div
                                            key={event.id || index}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.3, delay: index * 0.05 }}
                                            className="relative"
                                        >
                                            {/* Dot on Line */}
                                            <div className="absolute -left-[1.35rem] top-1.5 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800 bg-[var(--color-primary)] shadow-sm z-10 box-content"></div>

                                            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 mb-2 pl-4">
                                                <h4 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">
                                                    {event.label || (event.action === 'PROFILE_UPDATE' ? 'Record Updated' : event.action === 'STATUS_CHANGE' ? 'Status Changed' : event.action.replace(/_/g, ' '))}
                                                </h4>
                                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{formatDate(event.timestamp)}</span>
                                            </div>

                                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm relative ml-4">
                                                {/* Little arrow pointing left */}
                                                <div className="absolute top-4 -left-1.5 w-3 h-3 bg-white dark:bg-slate-900 border-l border-b border-slate-200 dark:border-slate-700 transform rotate-45"></div>
                                                <div className="text-base text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                                    {event.changes && event.changes.length > 0 ? (
                                                        <ul className="list-disc pl-4 space-y-1 mt-1">
                                                            {event.changes.map((change, i) => {
                                                                // Helper to safely render values that might be objects
                                                                const renderValue = (val) => {
                                                                    if (!val) return 'None';
                                                                    if (typeof val === 'object' && val !== null) {
                                                                        return val.name || val.title || JSON.stringify(val);
                                                                    }
                                                                    return String(val);
                                                                };

                                                                return (
                                                                    <li key={i}>
                                                                        <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{change.field.replace(/([A-Z])/g, ' $1').trim()}</span>:
                                                                        <span className="text-slate-500 line-through mx-2 text-xs">{renderValue(change.oldValue)}</span>
                                                                        <span className="text-[var(--color-primary)] font-bold">→ {renderValue(change.newValue)}</span>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    ) : (
                                                        event.description || (event.action === 'PROFILE_UPDATE' ? 'Employee profile data was updated' : `System status changed`)
                                                    )}
                                                </div>
                                                <div className="mt-4 flex items-center gap-2">
                                                    {getIcon(event.action)}
                                                    <span className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {event.action}
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                                    <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-slate-300">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-900 dark:text-white">No History Recorded</h4>
                                    <p className="text-sm text-slate-500 max-w-xs mx-auto mt-1">Timeline events will appear here once the employee has activity.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        // EMPTY STATE - SELECT AN EMPLOYEE
                        <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-8 text-center transition-all hover:border-[var(--color-primary)]/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/80 group">
                            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6 ring-8 ring-slate-50 dark:ring-slate-900 group-hover:scale-110 transition-transform duration-300 relative">
                                <svg className="w-10 h-10 text-slate-300 dark:text-slate-600 transition-colors group-hover:text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <div className="absolute top-0 right-0 w-6 h-6 bg-[var(--color-primary)] rounded-full animate-ping opacity-20"></div>
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Select an Employee</h3>
                            <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
                                Search and select an employee from the left panel to view their complete professional timeline and history records.
                            </p>
                            <div className="mt-8 flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                                <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                                <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeHistory;
