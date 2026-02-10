import { Link } from 'react-router-dom';

const QuickActions = ({ actions = [] }) => {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
                {actions.map((action) => (
                    <Link
                        key={action.to + action.label}
                        to={action.to}
                        className={`p-4 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${action.color === 'primary' || !action.color
                            ? 'bg-primary text-white hover:opacity-90 shadow-lg shadow-primary/20'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                    >
                        {action.icon && <span>{action.icon}</span>}
                        {action.label}
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default QuickActions;
