import { useState, useEffect } from 'react';
import api from '../../services/api';

const MyOrganization = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    const [myDept, setMyDept] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [deptRes, profileRes] = await Promise.all([
                    api.get('/departments'),
                    api.get('/employees/me')
                ]);

                if (deptRes.success) {
                    setDepartments(deptRes.data);
                }
                if (profileRes.success && profileRes.data.professionalInfo?.department) {
                    setMyDept(profileRes.data.professionalInfo.department);
                }
            } catch (err) {
                console.error("Failed to fetch organization structure", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <div className="flex justify-center items-center h-96 bg-slate-50 dark:bg-slate-900 transition-colors">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Loading Organization Structure...</p>
            </div>
        </div>
    );

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 md:space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">My Organization</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                {/* Visual Tree / Structure Card */}
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 p-6 sm:p-8 transition-colors">
                    <h2 className="text-lg font-black text-slate-800 dark:text-white mb-6 border-b border-slate-50 dark:border-slate-700/50 pb-4">Organization Structure</h2>
                    <div className="space-y-6">
                        {departments.map((dept) => (
                            <div key={dept._id} className="relative pl-8 border-l-2 border-slate-100 dark:border-slate-700">
                                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary/10 border-2 border-primary"></div>
                                <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 leading-none mb-2">{dept.name}</h3>
                                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">{dept.description}</p>
                            </div>
                        ))}
                        {departments.length === 0 && <p className="text-slate-400 dark:text-slate-600 italic">No structure defined.</p>}
                    </div>
                </div>

                {/* My Department Card */}
                <div className="bg-gradient-to-br from-primary via-primary-dark to-primary-950 rounded-[2.5rem] shadow-xl shadow-primary/20 dark:shadow-none p-8 md:p-12 text-white text-center flex flex-col justify-center items-center relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/10 transition-colors"></div>
                    <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-white/20">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    </div>
                    {myDept ? (
                        <>
                            <h3 className="text-2xl font-black mb-2">{myDept.name}</h3>
                            <p className="text-white/80 mb-8 text-sm sm:text-base font-medium opacity-80">{myDept.description || 'Assigned Department'}</p>
                        </>
                    ) : (
                        <>
                            <h3 className="text-2xl font-black mb-2">My Department</h3>
                            <p className="text-white/80 mb-8 font-medium">You have not been assigned a department yet.</p>
                        </>
                    )}
                    <button onClick={() => window.location.href = '/employee/profile'} className="px-6 py-3 bg-white text-primary rounded-xl text-sm font-black hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all shadow-lg">
                        View Profile
                    </button>
                    <p className="mt-6 text-[10px] text-white/40 font-medium">
                        {myDept ? "* Direct reports and head details available in profile." : "* Department details will be available once your profile is fully configured by HR."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default MyOrganization;
