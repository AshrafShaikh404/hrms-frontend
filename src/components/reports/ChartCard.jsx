import React from 'react';

const ChartCard = ({ title, children, action, height = "300px" }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
                {action && <div>{action}</div>}
            </div>
            <div className="w-full flex-grow relative" style={{ minHeight: height }}>
                {children}
            </div>
        </div>
    );
};

export default ChartCard;
