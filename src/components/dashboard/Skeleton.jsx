import React from 'react';

export const StatCardSkeleton = () => (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-sm animate-pulse border border-slate-100 h-[160px] flex flex-col justify-between">
        <div className="flex justify-between items-start">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl"></div>
            <div className="w-16 h-6 bg-slate-100 rounded-full"></div>
        </div>
        <div>
            <div className="w-24 h-4 bg-slate-100 rounded mb-2"></div>
            <div className="w-16 h-8 bg-slate-100 rounded"></div>
        </div>
    </div>
);

export const ChartCardSkeleton = ({ height = 300 }) => (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-sm animate-pulse border border-slate-100">
        <div className="w-48 h-6 bg-slate-100 rounded mb-6"></div>
        <div className={`w-full bg-slate-50 rounded-2xl`} style={{ height: `${height}px` }}></div>
    </div>
);

export const ActivityFeedSkeleton = () => (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-sm animate-pulse border border-slate-100">
        <div className="w-40 h-6 bg-slate-100 rounded mb-6"></div>
        {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4 mb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-full shrink-0"></div>
                <div className="flex-1 space-y-2">
                    <div className="w-full h-4 bg-slate-100 rounded"></div>
                    <div className="w-2/3 h-3 bg-slate-100 rounded"></div>
                </div>
            </div>
        ))}
    </div>
);
