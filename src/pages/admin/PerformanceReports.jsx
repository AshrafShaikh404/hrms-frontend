import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import ChartCard from '../../components/reports/ChartCard';
import ExportButton from '../../components/reports/ExportButton';
import ReactECharts from 'echarts-for-react';
import { toast } from 'react-hot-toast';

const PerformanceReports = () => {
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.get('/reports', {
                    params: { type: 'PERFORMANCE', month, year }
                });
                if (res && res.data) {
                    setData(res.data);
                }
            } catch (error) {
                console.error("Performance report fetch error:", error);
                toast.error("Failed to load performance data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [month, year]);

    const ratingChartOption = data?.ratingDistribution ? {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: Object.keys(data.ratingDistribution), axisLabel: { interval: 0, rotate: 30 } },
        yAxis: { type: 'value' },
        series: [
            {
                name: 'Count',
                type: 'bar',
                barWidth: '40%',
                data: Object.values(data.ratingDistribution),
                itemStyle: { color: '#8b5cf6' }
            }
        ]
    } : {};

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Performance Reports</h1>
                <ExportButton type="PERFORMANCE" month={month} year={year} />
            </div>

            <ReportFilterBar month={month} setMonth={setMonth} year={year} setYear={setYear} />

            {loading ? <div className="text-center py-10">Loading...</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ChartCard title="Performance Rating Distribution">
                        <ReactECharts option={ratingChartOption} style={{ height: '100%', width: '100%' }} />
                    </ChartCard>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Summary Metrics</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                                <span className="text-gray-600 dark:text-gray-400">Total Reviews Finalized</span>
                                <span className="font-bold text-gray-900 dark:text-white">{data?.totalReviewsFinalized || 0}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                                <span className="text-gray-600 dark:text-gray-400">Average Organization Score</span>
                                <span className="font-bold text-xl text-primary-600">{data?.averageScore || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PerformanceReports;
