import { useState, useEffect } from 'react';
import api from '../../services/api';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import MetricTile from '../../components/reports/MetricTile';
import ChartCard from '../../components/reports/ChartCard';
import ReactECharts from 'echarts-for-react';
import { Bell, CheckCircle, Mail, AlertCircle } from 'lucide-react';

const NotificationReports = () => {
    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        departmentId: ''
    });
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await api.get('/reports', {
                params: {
                    type: 'NOTIFICATION',
                    month: filters.month,
                    year: filters.year
                }
            });
            setData(res.data);
        } catch (error) {
            console.error('Error fetching notification reports:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filters]);

    const moduleChartOption = {
        tooltip: { trigger: 'item' },
        series: [
            {
                name: 'Notifications by Module',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
                label: { show: false, position: 'center' },
                emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
                data: data?.moduleDistribution?.map(m => ({ value: m.count, name: m._id })) || []
            }
        ]
    };

    const typeChartOption = {
        xAxis: { type: 'category', data: data?.typeDistribution?.map(t => t._id) || [] },
        yAxis: { type: 'value' },
        series: [{
            data: data?.typeDistribution?.map(t => t.count) || [],
            type: 'bar',
            itemStyle: {
                color: (params) => {
                    const colors = { info: '#3b82f6', success: '#22c55e', warning: '#eab308', error: '#ef4444' };
                    return colors[params.name] || '#6366f1';
                }
            }
        }]
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notification Reports</h1>
            </div>

            <ReportFilterBar
                filters={filters}
                setFilters={setFilters}
                showDepartment={false}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricTile
                    title="Total Sent"
                    value={data?.summary?.total || 0}
                    icon={<Bell className="w-5 h-5" />}
                    trend={{ value: 'System Volume', isPositive: true }}
                />
                <MetricTile
                    title="Read Rate"
                    value={`${data?.summary?.total ? Math.round((data.summary.read / data.summary.total) * 100) : 0}%`}
                    icon={<CheckCircle className="w-5 h-5 text-green-500" />}
                />
                <MetricTile
                    title="In-App Alerts"
                    value={data?.summary?.unread || 0}
                    icon={<AlertCircle className="w-5 h-5 text-blue-500" />}
                    trend={{ value: 'Pending Read', isPositive: false }}
                />
                <MetricTile
                    title="Average Delivery"
                    value="Instant"
                    icon={<Mail className="w-5 h-5 text-indigo-500" />}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Distribution by Module">
                    <ReactECharts option={moduleChartOption} style={{ height: '300px' }} />
                </ChartCard>
                <ChartCard title="Volume by Alert Type">
                    <ReactECharts option={typeChartOption} style={{ height: '300px' }} />
                </ChartCard>
            </div>
        </div>
    );
};

export default NotificationReports;
