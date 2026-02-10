const ActivityFeed = ({ activities = [], maxItems = 10 }) => {
    const getActionColor = (action) => {
        const colors = {
            CREATE: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
            UPDATE: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
            DELETE: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
            LOGIN: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
            APPROVE: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
            REJECT: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
        };
        return colors[action] || 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300';
    };

    const formatTime = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = now - d;

        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return d.toLocaleDateString('en-GB');
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors duration-300">
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                {activities.slice(0, maxItems).map((activity, index) => (
                    <div key={activity._id || index} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl transition-colors">
                        <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${getActionColor(activity.action)}`}>
                            {activity.action}
                        </span>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                                {activity.details || activity.model}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                                {activity.userId?.name || 'System'} • {formatTime(activity.createdAt)}
                            </p>
                        </div>
                    </div>
                ))}
                {activities.length === 0 && (
                    <p className="text-center text-slate-400 dark:text-slate-500 text-sm py-8">No recent activity</p>
                )}
            </div>
        </div>
    );
};

export default ActivityFeed;
