import React from 'react';

const MetricTile = ({ title, value, subtext, icon: Icon, trend, trendLabel = "vs last month" }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</h3>
                    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
                </div>
                {Icon && (
                    <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                        {React.isValidElement(Icon) ? (
                            Icon
                        ) : (
                            <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                        )}
                    </div>
                )}
            </div>
            {trend !== undefined && (
                <div className={`mt-4 flex items-center text-sm ${typeof trend === 'object'
                        ? (trend.isPositive ? 'text-green-600' : 'text-red-600')
                        : (trend >= 0 ? 'text-green-600' : 'text-red-600')
                    }`}>
                    <span className="font-medium">
                        {typeof trend === 'object' ? trend.value : `${trend > 0 ? '+' : ''}${trend}%`}
                    </span>
                    <span className="ml-2 text-gray-500 dark:text-gray-400">
                        {typeof trend === 'object' ? '' : trendLabel}
                    </span>
                </div>
            )}
        </div>
    );
};

export default MetricTile;
