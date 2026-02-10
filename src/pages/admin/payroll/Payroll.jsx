import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import toast from 'react-hot-toast';
import ConfirmModal from '../../../components/common/ConfirmModal';

const Payroll = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [payrolls, setPayrolls] = useState([]);
    const [monthLock, setMonthLock] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [skippedEmployees, setSkippedEmployees] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const { user } = useAuth();

    const fetchPayrollData = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/payroll?month=${month}&year=${year}`);
            if (response.success) {
                setPayrolls(response.data.payrolls);
                setMonthLock(response.data.monthLock);
                setError(null);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch payroll records');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrollData();
        fetchEmployees();
    }, [month, year]);

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            if (res.success) setEmployees(res.data);
        } catch (err) {
            console.error("Failed to fetch employees", err);
        }
    };

    const handleGenerate = async () => {
        setProcessing(true);
        try {
            const payload = { month, year };
            if (selectedEmployee) payload.employeeId = selectedEmployee;

            const response = await api.post('/payroll/generate', payload);
            if (response.success) {
                toast.success(selectedEmployee ? 'Employee payroll drafted' : 'Payroll cycle initiated');
                setSkippedEmployees(response.data.skippedEmployees);
                await fetchPayrollData();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Generation failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleCalculateAll = async () => {
        setProcessing(true);
        try {
            const response = await api.post('/payroll/calculate', { month, year });
            if (response.success) {
                toast.success('All salaries calculated');
                await fetchPayrollData();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Calculation failed');
        } finally {
            setProcessing(false);
        }
    };

    const handleLockRecord = (pId) => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Lock Payroll Record',
            message: 'Locking this record will generate a legal payslip snapshot. This action enables the next stage of the payroll lifecycle.',
            onConfirm: () => executeLock(pId)
        });
    };

    const executeLock = async (id) => {
        setProcessing(true);
        try {
            const response = await api.post(`/payroll/lock/${id}`);
            if (response.success) {
                toast.success('Record locked successfully');
                await fetchPayrollData();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Locking failed');
        } finally {
            setProcessing(false);
        }
    };

    const handlePayRecord = (pId) => {
        setModalConfig({
            isOpen: true,
            type: 'info',
            title: 'Finalize Payment',
            message: 'Marking as paid is irreversible. This will finalize the employee record for this month.',
            onConfirm: () => executePay(pId)
        });
    };

    const executePay = async (id) => {
        setProcessing(true);
        try {
            const response = await api.post(`/payroll/pay/${id}`);
            if (response.success) {
                toast.success('Salary marked as paid');
                await fetchPayrollData();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Payment update failed');
        } finally {
            setProcessing(false);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            'Open': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
            'Draft': 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
            'Calculated': 'bg-primary/10 dark:bg-primary/20 text-primary dark:text-primary-light',
            'Locked': 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
            'Paid': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
        };
        return <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${styles[status] || styles['Draft']}`}>{status}</span>;
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-6 min-h-screen bg-transparent transition-colors duration-300">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Payroll Management</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Review, calculate and finalize monthly salaries.</p>
                </div>

                <div className="flex flex-wrap gap-3 bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
                    <select
                        value={selectedEmployee}
                        onChange={(e) => setSelectedEmployee(e.target.value)}
                        className="border-none focus:ring-0 text-sm font-bold text-slate-700 dark:text-slate-200 bg-transparent w-40 cursor-pointer outline-none"
                    >
                        <option value="" className="dark:bg-slate-900">All Employees</option>
                        {employees.map(emp => (
                            <option key={emp._id} value={emp._id} className="dark:bg-slate-900">{emp.userId?.name || emp.employeeId} ({emp.employeeId})</option>
                        ))}
                    </select>

                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 my-auto"></div>

                    <select
                        value={month}
                        onChange={(e) => setMonth(parseInt(e.target.value))}
                        className="border-none focus:ring-0 text-sm font-bold text-slate-700 dark:text-slate-200 bg-transparent cursor-pointer hover:text-primary transition-colors outline-none"
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1} className="dark:bg-slate-900">
                                {new Date(0, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>

                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 my-auto"></div>

                    <select
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value))}
                        className="border-none focus:ring-0 text-sm font-bold text-slate-700 dark:text-slate-200 bg-transparent cursor-pointer hover:text-primary transition-colors pr-8 outline-none"
                    >
                        {[2024, 2025, 2026].map(y => (
                            <option key={y} value={y} className="dark:bg-slate-900">{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Cycle Status Bar */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`p-4 rounded-2xl ${monthLock?.status === 'Open' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' :
                        monthLock?.status === 'Locked' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' :
                            monthLock?.status === 'Paid' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' :
                                'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                        }`}>
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest mb-1">Cycle Status</p>
                        <h3 className="font-black text-2xl text-slate-800 dark:text-white">{monthLock ? getStatusBadge(monthLock.status) : <span className="text-slate-400 dark:text-slate-500">Not Initiated</span>}</h3>
                    </div>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                    {monthLock?.status === 'Open' && (
                        <button
                            onClick={handleGenerate}
                            disabled={processing}
                            className="flex-1 md:flex-none bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20 transition-all active:scale-95"
                        >
                            Regenerate Draft
                        </button>
                    )}
                    {!monthLock && (
                        <button
                            onClick={handleGenerate}
                            disabled={processing}
                            className="flex-1 md:flex-none bg-primary text-white px-6 py-3 rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20 transition-all active:scale-95"
                        >
                            Initiate & Generate
                        </button>
                    )}
                    {monthLock?.status === 'Open' && payrolls.length > 0 && (
                        <button
                            onClick={handleCalculateAll}
                            disabled={processing}
                            className="flex-1 md:flex-none bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:opacity-90 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                        >
                            Calculate All
                        </button>
                    )}
                </div>
            </div>

            {/* Skip Report */}
            {(skippedEmployees.length > 0 || (monthLock?.skippedEmployees?.length > 0)) && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 transition-colors">
                    <h4 className="text-amber-800 dark:text-amber-400 font-black text-sm uppercase tracking-wider flex items-center gap-2 mb-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Skip Report: Employees missing Salary Info
                    </h4>
                    <ul className="mt-2 space-y-2">
                        {(skippedEmployees.length > 0 ? skippedEmployees : (monthLock?.skippedEmployees || [])).map((emp, i) => (
                            <li key={i} className="text-sm text-amber-700 dark:text-amber-300 font-medium bg-amber-100/50 dark:bg-amber-900/30 p-2 rounded-lg">
                                • <strong>{emp.employeeId}</strong> ({emp.name}): {emp.reason}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Payroll Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                        <thead className="bg-slate-50/50 dark:bg-slate-800/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Employee</th>
                                <th className="px-6 py-4 text-left text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attendance</th>
                                <th className="px-6 py-4 text-right text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Gross Pay</th>
                                <th className="px-6 py-4 text-right text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Deductions</th>
                                <th className="px-6 py-4 text-right text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Net Pay</th>
                                <th className="px-6 py-4 text-right text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Action / Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">Loading payroll data...</td>
                                </tr>
                            ) : payrolls.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">No payroll records found for this period.</td>
                                </tr>
                            ) : (
                                payrolls.map((p) => (
                                    <tr key={p._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary dark:text-primary-light font-black text-sm mr-3">
                                                    {p.employeeId?.firstName?.[0] || '?'}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-900 dark:text-white">{p.employeeId?.firstName} {p.employeeId?.lastName}</div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{p.employeeId?.employeeId}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg inline-block">
                                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">P: {p.attendanceSummary.presentDays || 0}</span>
                                                <span className="mx-2 text-slate-300 dark:text-slate-600">|</span>
                                                <span className="text-red-500 dark:text-red-400 font-bold">A: {p.attendanceSummary.absentDays || 0}</span>
                                                <span className="mx-2 text-slate-300 dark:text-slate-600">|</span>
                                                <span className="text-amber-600 dark:text-amber-400 font-bold">LOP: {p.attendanceSummary.lopDays || 0}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-900 dark:text-white font-black">
                                            ₹{(p.earnings?.grossPay || 0).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-rose-600 dark:text-rose-400 font-bold">
                                            -₹{((p.deductions?.pf || 0) + (p.deductions?.esi || 0) + (p.deductions?.tax || 0) + (p.deductions?.lopAmount || 0)).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-black text-primary text-base">
                                            ₹{(p.netPay || 0).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex justify-end gap-3 items-center">
                                                {getStatusBadge(p.status)}

                                                {p.status === 'Calculated' && user.role === 'admin' && (
                                                    <button
                                                        onClick={() => handleLockRecord(p._id)}
                                                        className="text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 font-black text-[10px] uppercase bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/30 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-800 transition-colors"
                                                    >
                                                        Lock
                                                    </button>
                                                )}

                                                {p.status === 'Locked' && user.role === 'admin' && (
                                                    <button
                                                        onClick={() => handlePayRecord(p._id)}
                                                        className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-black text-[10px] uppercase bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors"
                                                    >
                                                        Pay
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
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

export default Payroll;
