import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const MyPayslips = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMyPayrolls = async () => {
            try {
                const response = await api.get('/payroll/me');
                if (response.success) {
                    setPayrolls(response.data);
                }
            } catch (err) {
                setError('Failed to fetch payslips');
            } finally {
                setLoading(false);
            }
        };
        fetchMyPayrolls();
    }, []);

    const handleDownload = async (payslipId, month, year) => {
        if (!payslipId) {
            toast.error("Payslip not yet generated for this record.");
            return;
        }
        try {
            // Using the secure endpoint from Step 11
            const response = await api.get(`/payroll/payslip/${payslipId}`, {
                responseType: 'blob'
            });

            // Create a blob link to download
            const url = window.URL.createObjectURL(new Blob([response]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Payslip_${month}_${year}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to download payslip. Please try refreshing the page.';
            toast.error(msg);
        }
    };

    const getMonthName = (month) => {
        return new Date(0, month - 1).toLocaleString('default', { month: 'long' });
    };

    if (loading) return (
        <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 md:space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
            <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">My Payslips</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">Secure access to your monthly salary statements.</p>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-xl text-sm border border-red-100 dark:border-red-800/30 font-bold">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {payrolls.length === 0 ? (
                    <div className="col-span-full bg-white dark:bg-slate-800 p-8 sm:p-12 text-center rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700 transition-colors">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="h-8 w-8 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="mt-2 text-lg font-black text-slate-900 dark:text-white">No payslips found</h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-medium">Your payslips will appear here once finalized.</p>
                    </div>
                ) : (
                    payrolls.map((p) => (
                        <div key={p._id} className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl hover:border-primary/20 dark:hover:border-primary/20 transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className="p-4 bg-primary/10 rounded-2xl group-hover:bg-primary transition-colors">
                                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-primary group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <span className="px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-[10px] font-black uppercase rounded-lg tracking-wider border border-green-100 dark:border-green-800/30">
                                    Paid
                                </span>
                            </div>

                            <div className="mb-6">
                                <h4 className="text-xl font-black text-slate-900 dark:text-white">{getMonthName(p.month)} {p.year}</h4>
                                <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">Salary Slip</p>
                            </div>

                            <div className="flex items-end justify-between border-t border-slate-50 dark:border-slate-700 pt-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Net Pay</p>
                                    <p className="text-lg font-black text-slate-800 dark:text-slate-200">₹{(p.netPay || 0).toLocaleString()}</p>
                                </div>
                                <button
                                    onClick={() => handleDownload(p.payslipId, p.month, p.year)}
                                    className="p-3 bg-slate-900 dark:bg-slate-700 text-white rounded-xl hover:bg-black dark:hover:bg-slate-600 transition-all shadow-lg hover:shadow-xl active:scale-95"
                                    title="Download PDF"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MyPayslips;
