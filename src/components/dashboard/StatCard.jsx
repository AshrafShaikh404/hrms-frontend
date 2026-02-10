const StatCard = ({ title, value, subtitle, icon, color = 'indigo', trend = null }) => {
    const colorClasses = {
        indigo: 'text-[var(--color-primary)]',
        green: 'text-emerald-600 dark:text-emerald-400',
        red: 'text-rose-600 dark:text-rose-400',
        yellow: 'text-amber-600 dark:text-amber-400',
        purple: 'text-violet-600 dark:text-violet-400',
        blue: 'text-sky-600 dark:text-sky-400',
        slate: 'text-slate-600 dark:text-slate-400'
    };

    const iconBg = {
        indigo: 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]',
        green: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        red: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400',
        yellow: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
        purple: 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400',
        blue: 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400',
        slate: 'bg-slate-50 dark:bg-slate-500/10 text-slate-600 dark:text-slate-400'
    };

    return (
        <div className="bg-white dark:bg-slate-900 shadow-sm dark:shadow-none border border-gray-100 dark:border-slate-800 rounded-[2rem] p-5 sm:p-6 transition-all hover:shadow-md hover:-translate-y-1">
            <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 leading-tight">{title}</p>


                    <p className={`text-2xl sm:text-3xl font-black tracking-tight ${colorClasses[color]} dark:text-white`}>{value}</p>
                    {subtitle && <p className="text-[10px] sm:text-xs font-medium text-slate-400 dark:text-slate-500 mt-1 truncate">{subtitle}</p>}
                </div>
                {icon && (
                    <div className={`text-xl sm:text-2xl p-3 rounded-2xl ${iconBg[color]} shrink-0 transition-transform group-hover:scale-110`}>
                        {icon}
                    </div>
                )}
            </div>
            {trend !== null && (
                <div className="mt-4 pt-4 border-t border-gray-50 dark:border-slate-800/50 flex items-center gap-2">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${trend >= 0 ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400'}`}>
                        {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">vs last month</span>
                </div>
            )}
        </div>
    );
};

export default StatCard;
