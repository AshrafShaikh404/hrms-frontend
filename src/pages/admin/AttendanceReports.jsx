import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import ChartCard from '../../components/reports/ChartCard';
import ExportButton from '../../components/reports/ExportButton';
import ReactECharts from 'echarts-for-react';
import { toast } from 'react-hot-toast';

const AttendanceReports = () => {
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.get('/reports', {
                    params: { type: 'ATTENDANCE', month, year }
                });
                if (res && res.data) {
                    setData(res.data);
                }
            } catch (error) {
                console.error("Attendance report fetch error:", error);
                toast.error("Failed to load attendance data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [month, year]);

    const statusChartOption = data?.statusDistribution ? {
        tooltip: { trigger: 'item' },
        legend: { bottom: '0%' },
        series: [
            {
                name: 'Status',
                type: 'pie',
                radius: '60%',
                data: Object.entries(data.statusDistribution).map(([key, value]) => ({
                    value: value,
                    name: key
                })),
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    } : {};

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Reports</h1>
                <ExportButton type="ATTENDANCE" month={month} year={year} />
            </div>

            <ReportFilterBar month={month} setMonth={setMonth} year={year} setYear={setYear} />

            {loading ? <div className="text-center py-10">Loading...</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ChartCard title="Attendance Status Distribution">
                        <ReactECharts option={statusChartOption} style={{ height: '100%', width: '100%' }} />
                    </ChartCard>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Summary Metrics</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                                <span className="text-gray-600 dark:text-gray-400">Total Late Marks</span>
                                <span className="font-bold text-gray-900 dark:text-white">{data?.totalLateMarks || 0}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                                <span className="text-gray-600 dark:text-gray-400">Avg Work Hours</span>
                                <span className="font-bold text-gray-900 dark:text-white">{data?.avgWorkHours || 0}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                                <span className="text-gray-600 dark:text-gray-400">Active Employees</span>
                                <span className="font-bold text-gray-900 dark:text-white">{data?.activeEmployeeBase || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceReports;
