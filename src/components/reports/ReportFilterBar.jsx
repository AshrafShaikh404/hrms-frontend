import React from 'react';

const ReportFilterBar = ({
    month, setMonth,
    year, setYear,
    departmentId, setDepartmentId,
    departments = [],
    showDepartmentFilter = false
}) => {

    // Generate years (past 5 years)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    const months = [
        { value: 1, label: 'January' },
        { value: 2, label: 'February' },
        { value: 3, label: 'March' },
        { value: 4, label: 'April' },
        { value: 5, label: 'May' },
        { value: 6, label: 'June' },
        { value: 7, label: 'July' },
        { value: 8, label: 'August' },
        { value: 9, label: 'September' },
        { value: 10, label: 'October' },
        { value: 11, label: 'November' },
        { value: 12, label: 'December' },
    ];

    return (
        <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
            {/* Month Selector */}
            <div className="flex flex-col">
                <label className="text-xs text-gray-500 mb-1">Month</label>
                <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    {months.map(m => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                </select>
            </div>

            {/* Year Selector */}
            <div className="flex flex-col">
                <label className="text-xs text-gray-500 mb-1">Year</label>
                <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    {years.map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>

            {/* Department Selector (Conditional) */}
            {showDepartmentFilter && (
                <div className="flex flex-col min-w-[200px]">
                    <label className="text-xs text-gray-500 mb-1">Department</label>
                    <select
                        value={departmentId || ''}
                        onChange={(e) => setDepartmentId(e.target.value || null)}
                        className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept._id} value={dept._id}>{dept.departmentName}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
};

export default ReportFilterBar;
