import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ReportFilterBar from '../../components/reports/ReportFilterBar';
import ChartCard from '../../components/reports/ChartCard';
import ExportButton from '../../components/reports/ExportButton';
import ReactECharts from 'echarts-for-react';
import { toast } from 'react-hot-toast';

const PayrollReports = () => {
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.get('/reports', {
                    params: { type: 'PAYROLL', month, year }
                });
                if (res && res.data) {
                    setData(res.data);
                }
            } catch (error) {
                console.error("Payroll report fetch error:", error);
                toast.error("Failed to load payroll data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [month, year]);

    // Preapre Chart Data
    const deptChartOption = data?.departmentWise ? {
        tooltip: { trigger: 'item' },
        legend: { bottom: '0%' },
        series: [
            {
                name: 'Cost by Department',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: { show: false, position: 'center' },
                emphasis: {
                    label: { show: true, fontSize: 14, fontWeight: 'bold' }
                },
                data: Object.values(data.departmentWise).map(d => ({
                    value: d.totalCost,
                    name: d.departmentName
                }))
            }
        ]
    } : {};

    const summaryChartOption = data ? {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: ['Net Pay', 'Taxes', 'PF', 'ESI'] },
        yAxis: { type: 'value' },
        series: [
            {
                name: 'Amount',
                type: 'bar',
                barWidth: '40%',
                data: [data.totalNetPay, data.totalTax, data.totalPF, data.totalESI],
                itemStyle: { color: '#6366f1' }
            }
        ]
    } : {};

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payroll Reports</h1>
                <ExportButton type="PAYROLL" month={month} year={year} />
            </div>

            <ReportFilterBar month={month} setMonth={setMonth} year={year} setYear={setYear} />

            {loading ? <div className="text-center py-10">Loading...</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ChartCard title="Department-wise Cost Distribution">
                        <ReactECharts option={deptChartOption} style={{ height: '100%', width: '100%' }} />
                    </ChartCard>
                    <ChartCard title="Payroll Components Breakdown">
                        <ReactECharts option={summaryChartOption} style={{ height: '100%', width: '100%' }} />
                    </ChartCard>
                </div>
            )}
        </div>
    );
};

export default PayrollReports;
