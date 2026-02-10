import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import MetricTile from '../../components/reports/MetricTile';
import { DollarSign, Users, Clock, Star, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ReportsDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1); // 1-12
    const [year, setYear] = useState(new Date().getFullYear());
    const [stats, setStats] = useState({
        payroll: { totalCost: 0, headcount: 0 },
        attendance: { avgWorkHours: 0, lateMarks: 0, activeBase: 0 },
        performance: { avgScore: 0, reviews: 0 }
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                // Fetch all 3 reports parallel
                const [payrollRes, attendanceRes, performanceRes] = await Promise.allSettled([
                    api.get('/reports', { params: { type: 'PAYROLL', month, year } }),
                    api.get('/reports', { params: { type: 'ATTENDANCE', month, year } }),
                    api.get('/reports', { params: { type: 'PERFORMANCE', month, year } })
                ]);

                const newStats = { ...stats };

                if (payrollRes.status === 'fulfilled' && payrollRes.value.data) {
                    const d = payrollRes.value.data;
                    newStats.payroll = {
                        totalCost: d.totalPayrollCost || 0,
                        headcount: d.totalprocessed || 0
                    };
                }

                if (attendanceRes.status === 'fulfilled' && attendanceRes.value.data) {
                    const d = attendanceRes.value.data;
                    newStats.attendance = {
                        avgWorkHours: d.avgWorkHours || 0,
                        lateMarks: d.totalLateMarks || 0,
                        activeBase: d.activeEmployeeBase || 0
                    };
                }

                if (performanceRes.status === 'fulfilled' && performanceRes.value.data) {
                    const d = performanceRes.value.data;
                    newStats.performance = {
                        avgScore: d.averageScore || 0,
                        reviews: d.totalReviewsFinalized || 0
                    };
                }

                setStats(newStats);

            } catch (error) {
                console.error("Dashboard fetch error:", error);
                toast.error("Failed to load some report data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [month, year]);

    const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Reports & Analytics</h1>

            <ReportFilterBar
                month={month} setMonth={setMonth}
                year={year} setYear={setYear}
            />

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <>
                    {/* KPI Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <MetricTile
                            title="Total Payroll Cost"
                            value={formatCurrency(stats.payroll.totalCost)}
                            subtext={`${stats.payroll.headcount} Employees Processed`}
                            icon={DollarSign}
                        />
                        <MetricTile
                            title="Avg Attendance (Hrs)"
                            value={`${stats.attendance.avgWorkHours} hrs`}
                            subtext={`${stats.attendance.lateMarks} Late Marks`}
                            icon={Clock}
                        />
                        <MetricTile
                            title="Avg Performance"
                            value={stats.performance.avgScore}
                            subtext={`${stats.performance.reviews} Reviews Finalized`}
                            icon={Star}
                        />
                        <MetricTile
                            title="Headcount"
                            value={stats.attendance.activeBase}
                            subtext="Active Employees"
                            icon={Users}
                        />
                    </div>

                    {/* Quick Links / Sections */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Payroll Section */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-500 cursor-pointer transition-colors"
                            onClick={() => navigate('/admin/reports/payroll')}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-lg dark:text-white">Payroll Reports</h3>
                                <DollarSign className="text-primary-500" />
                            </div>
                            <p className="text-sm text-gray-500 mb-4">View detailed salary distribution, tax deductions, and department-wise costs.</p>
                            <span className="text-primary-600 text-sm font-medium hover:underline">View Details &rarr;</span>
                        </div>

                        {/* Attendance Section */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-500 cursor-pointer transition-colors"
                            onClick={() => navigate('/admin/reports/attendance')}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-lg dark:text-white">Attendance Reports</h3>
                                <Clock className="text-primary-500" />
                            </div>
                            <p className="text-sm text-gray-500 mb-4">Analyze absenteeism, late arrivals, and working hour trends.</p>
                            <span className="text-primary-600 text-sm font-medium hover:underline">View Details &rarr;</span>
                        </div>

                        {/* Performance Section */}
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-500 cursor-pointer transition-colors"
                            onClick={() => navigate('/admin/reports/performance')}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-semibold text-lg dark:text-white">Performance Reports</h3>
                                <Star className="text-primary-500" />
                            </div>
                            <p className="text-sm text-gray-500 mb-4">Track performance cycles, rating distributions, and top performers.</p>
                            <span className="text-primary-600 text-sm font-medium hover:underline">View Details &rarr;</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ReportsDashboard;
