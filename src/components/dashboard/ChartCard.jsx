const ChartCard = ({ title, subtitle, children, className = '' }) => {
    return (
        <div className={`bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm dark:shadow-none border border-gray-100 dark:border-slate-800 transition-all ${className}`}>
            <div className="mb-4">
                <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{title}</h3>
                {subtitle && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subtitle}</p>}
            </div>
            <div className="w-full">
                {children}
            </div>
        </div>
    );
};

export default ChartCard;
