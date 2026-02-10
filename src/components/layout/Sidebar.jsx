import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isMobile = false, onClose = () => { } }) => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [openMenus, setOpenMenus] = useState({});

    // On mobile, never collapse (always full width when open). Desktop uses theme preference.
    const isCollapsed = isMobile ? false : !theme.sidebarCaption;
    const isActive = (path) => location.pathname === path;
    const isDefaultTheme = theme.themeMode === 'default';

    const toggleMenu = (menu) => {
        setOpenMenus(prev => {
            // If the clicked menu is currently open, we close it (empty state)
            // If it's closed, we open IT and close everything else (object with just that key)
            if (prev[menu]) {
                return {};
            } else {
                return { [menu]: true };
            }
        });
    };

    const handleLinkClick = () => {
        if (isMobile) onClose();
    };

    const LinkItem = ({ to, label, icon, isSubItem = false }) => (
        <li className="mb-1">
            <Link
                to={to}
                onClick={handleLinkClick}
                className={`flex items-center gap-3 p-2.5 rounded-xl transition-all duration-300 ${isActive(to)
                    ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/20 font-bold'
                    : (isDefaultTheme ? 'text-slate-400 hover:bg-slate-800/50 hover:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-[var(--color-primary)] dark:hover:text-white')
                    } ${isCollapsed ? 'justify-center mx-1' : (isSubItem ? 'ml-9 mr-2 text-xs' : 'mx-2 text-sm')}`}
                title={isCollapsed ? label : ''}
            >
                {icon && <span className="w-5 h-5 min-w-[1.25rem]">{icon}</span>}
                {!isCollapsed && <span className="transition-opacity duration-300">{label}</span>}
            </Link>
        </li>
    );

    const AccordionItem = ({ label, icon, children, menuId }) => {
        const isOpen = openMenus[menuId];

        // Use React.Children to safely handle children
        const childrenArray = React.Children.toArray(children);

        const hasActiveChild = childrenArray.some(child => {
            if (child && child.props && child.props.children) {
                const subChildren = React.Children.toArray(child.props.children);
                if (subChildren.some(c => c && c.props && isActive(c.props.to))) return true;
            }
            return child && child.props && isActive(child.props.to);
        });

        return (
            <li className="mb-1">
                <button
                    onClick={() => toggleMenu(menuId)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all duration-300 mx-2 ${isOpen || hasActiveChild
                        ? (isDefaultTheme ? 'text-white' : 'text-[var(--color-primary)] font-bold')
                        : (isDefaultTheme ? 'text-slate-400 hover:bg-slate-800/50 hover:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800')
                        } ${isCollapsed ? 'hidden' : ''}`}
                >
                    <div className="flex items-center gap-3">
                        {icon && <span className="w-5 h-5 min-w-[1.25rem]">{icon}</span>}
                        <span className="text-sm">{label}</span>
                    </div>
                    <svg
                        className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                <AnimatePresence>
                    {isOpen && !isCollapsed && (
                        <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden bg-slate-50/10 dark:bg-slate-900/10 rounded-xl mt-1"
                        >
                            {children}
                        </motion.ul>
                    )}
                </AnimatePresence>
                {isCollapsed && (
                    <div className="flex justify-center mb-2">
                        <div className={`p-2 rounded-lg ${hasActiveChild ? 'bg-[var(--color-primary)] text-white' : 'text-slate-400'}`} title={label}>
                            {icon}
                        </div>
                    </div>
                )}
            </li>
        );
    };

    // Icons
    const Icons = {
        Dashboard: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
        Org: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
        Employees: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
        User: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
        Clock: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        Calendar: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
        Performance: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
        Document: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
        Payroll: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        Reports: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 01-2 2h22a2 2 0 01-2-2v-6a2 2 0 00-2-2h-2a2 2 0 00-2 2v6" /></svg>,
        Documents: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2v-2" /></svg>,
        Settings: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    };

    const sidebarClasses = `${isMobile ? 'w-64 fixed inset-y-0 left-0 z-50' : (isCollapsed ? 'w-20' : 'w-64')} ${isMobile ? '' : 'hidden lg:flex'} min-h-screen flex flex-col transition-all duration-500 ease-in-out overflow-hidden ${isDefaultTheme
        ? 'bg-slate-900 border-r border-slate-800 text-white shadow-2xl'
        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white border-r border-gray-100 dark:border-slate-800 shadow-xl'
        }`;

    return (
        <aside className={sidebarClasses}>
            {/* Header */}
            <div className={`p-6 border-b flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'justify-between'} ${isDefaultTheme ? 'border-slate-800' : 'border-gray-50 dark:border-slate-800'}`}>
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[var(--color-primary)] rounded-xl flex items-center justify-center font-black text-white shrink-0 shadow-lg shadow-[var(--color-primary)]/30 text-xl tracking-tighter">H</div>
                    {!isCollapsed && <h2 className="text-xl font-black tracking-tight transition-opacity duration-300">HRMS Pro</h2>}
                </div>
                {isMobile && (
                    <button onClick={onClose} className="text-slate-500 hover:text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 overflow-y-auto scrollbar-hide">
                <ul>
                    <li className={`text-[10px] font-black uppercase tracking-widest mt-2 mb-4 ml-4 ${isDefaultTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'}`}>
                        {isCollapsed ? '...' : 'Main Menu'}
                    </li>
                    <LinkItem to={`/${user?.role}/dashboard`} label="Dashboard" icon={Icons.Dashboard} />

                    {/* ADMIN MENU */}
                    {user?.role === 'admin' && (
                        <>
                            <li className={`text-[10px] font-black uppercase tracking-widest mt-6 mb-4 ml-4 ${isDefaultTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'}`}>
                                {isCollapsed ? '...' : 'Admin Control'}
                            </li>
                            <AccordionItem label="Employees" icon={Icons.Employees} menuId="employees">
                                <LinkItem to="/admin/employees" label="Employee Directory" isSubItem />
                                <LinkItem to="/admin/employees/history" label="Employee History" isSubItem />
                                <LinkItem to="/admin/employees/add" label="Add Employee" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Organization" icon={Icons.Org} menuId="org">
                                <LinkItem to="/admin/organization" label="Overview" isSubItem />
                                <LinkItem to="/admin/departments" label="Departments" isSubItem />
                                <LinkItem to="/admin/designations" label="Designations" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Leave" icon={Icons.Calendar} menuId="leave">
                                <LinkItem to="/admin/leaves/calendar" label="Leave Calendar" isSubItem />
                                <LinkItem to="/admin/leaves" label="Leave Requests" isSubItem />
                                <LinkItem to="/admin/leaves/policies" label="Leave Policies" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Attendance" icon={Icons.Clock} menuId="attendance">
                                <LinkItem to="/admin/attendance" label="Daily Logs" isSubItem />
                                <LinkItem to="/admin/attendance/shifts" label="Work Shifts" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Performance Mgmt" icon={Icons.Performance} menuId="admin_perf">
                                <LinkItem to="/admin/performance/dashboard" label="Review Monitor" isSubItem />
                                <LinkItem to="/admin/performance/cycles" label="Cycles" isSubItem />
                                <LinkItem to="/admin/performance/kpis" label="KPI Config" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Financials" icon={Icons.Payroll} menuId="admin_payroll">
                                <LinkItem to="/admin/payroll" label="Payroll Processing" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Reports & Analytics" icon={Icons.Reports} menuId="admin_reports">
                                <LinkItem to="/admin/reports" label="Insights Dashboard" isSubItem />
                                <LinkItem to="/admin/reports/payroll" label="Payroll Reports" isSubItem />
                                <LinkItem to="/admin/reports/attendance" label="Attendance Reports" isSubItem />
                                <LinkItem to="/admin/reports/performance" label="Performance Reports" isSubItem />
                                <LinkItem to="/admin/reports/notifications" label="Notification Reports" isSubItem />
                            </AccordionItem>
                            <LinkItem to="/admin/documents" label="Document Repository" icon={Icons.Documents} />
                        </>
                    )}

                    {/* HR MANAGEMENT MENU */}
                    {user?.role === 'hr' && (
                        <>
                            <li className={`text-[10px] font-black uppercase tracking-widest mt-6 mb-4 ml-4 ${isDefaultTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'}`}>
                                {isCollapsed ? '...' : 'HR Management'}
                            </li>
                            <AccordionItem label="Employees" icon={Icons.Employees} menuId="hr_employees">
                                <LinkItem to="/admin/employees" label="Employee Directory" isSubItem />
                                <LinkItem to="/admin/employees/history" label="Employee History" isSubItem />
                                <LinkItem to="/admin/employees/add" label="Add Employee" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Organization" icon={Icons.Org} menuId="hr_org">
                                <LinkItem to="/hr/organization" label="Structure" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Attendance Mgmt" icon={Icons.Clock} menuId="hr_attendance">
                                <LinkItem to="/hr/attendance" label="Daily Logs" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Leave Mgmt" icon={Icons.Calendar} menuId="hr_leave">
                                <LinkItem to="/hr/leaves/calendar" label="Leave Calendar" isSubItem />
                                <LinkItem to="/hr/leaves" label="Leave Requests" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Performance Mgmt" icon={Icons.Performance} menuId="hr_perf">
                                <LinkItem to="/admin/performance/dashboard" label="Review Monitor" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Financials" icon={Icons.Payroll} menuId="hr_payroll">
                                <LinkItem to="/admin/payroll" label="Payroll Processing" isSubItem />
                            </AccordionItem>

                            <AccordionItem label="Reports & Analytics" icon={Icons.Reports} menuId="hr_reports">
                                <LinkItem to="/admin/reports" label="Insights Dashboard" isSubItem />
                                <LinkItem to="/admin/reports/payroll" label="Payroll Reports" isSubItem />
                                <LinkItem to="/admin/reports/attendance" label="Attendance Reports" isSubItem />
                                <LinkItem to="/admin/reports/performance" label="Performance Reports" isSubItem />
                                <LinkItem to="/admin/reports/notifications" label="Notification Reports" isSubItem />
                            </AccordionItem>
                            <LinkItem to="/admin/documents" label="Document Repository" icon={Icons.Documents} />
                        </>
                    )}

                    {/* MANAGER MENU */}
                    {user?.role === 'Manager' && (
                        <>
                            <li className={`text-[10px] font-black uppercase tracking-widest mt-6 mb-4 ml-4 ${isDefaultTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'}`}>
                                {isCollapsed ? '...' : 'Team Management'}
                            </li>
                            <AccordionItem label="Reports & Analytics" icon={Icons.Reports} menuId="mgr_reports">
                                <LinkItem to="/admin/reports" label="Dept. Dashboard" isSubItem />
                                <LinkItem to="/admin/reports/payroll" label="Dept. Payroll" isSubItem />
                                <LinkItem to="/admin/reports/attendance" label="Dept. Attendance" isSubItem />
                                <LinkItem to="/admin/reports/performance" label="Dept. Performance" isSubItem />
                                <LinkItem to="/admin/reports/notifications" label="Dept. Notifications" isSubItem />
                            </AccordionItem>
                            <LinkItem to="/admin/documents" label="Doc Repository" icon={Icons.Documents} />
                        </>
                    )}

                    {/* MY PERSONAL (NON-ADMIN) */}
                    {user?.role !== 'admin' && (
                        <>
                            <li className={`text-[10px] font-black uppercase tracking-widest mt-6 mb-4 ml-4 ${isDefaultTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'}`}>
                                {isCollapsed ? '...' : 'My Workspace'}
                            </li>
                            <AccordionItem label="My Personal" icon={Icons.User} menuId="personal">

                                <LinkItem
                                    to={user?.role === 'employee' ? '/employee/attendance' : `/${user?.role}/my-attendance`}
                                    label="My Attendance"
                                    isSubItem
                                />
                                <LinkItem
                                    to={user?.role === 'admin' ? '/admin/leaves/calendar' : `/${user?.role}/leaves/calendar`}
                                    label="Calendar"
                                    isSubItem
                                />
                                <LinkItem
                                    to={user?.role === 'employee' ? '/employee/leaves' : `/${user?.role}/my-leaves`}
                                    label="My Requests"
                                    isSubItem
                                />
                            </AccordionItem>
                            <LinkItem to="/employee/payslips" label="My Payslips" icon={Icons.Document} />

                            <AccordionItem label="My Performance" icon={Icons.Performance} menuId="my_performance">
                                <LinkItem to="/employee/performance/goals" label="My Goals" isSubItem />
                                <LinkItem to="/employee/performance/self-review" label="Self Review" isSubItem />
                                <LinkItem to="/employee/performance/my-performance" label="My Results" isSubItem />
                            </AccordionItem>
                            <LinkItem to="/employee/documents" label="My Documents" icon={Icons.Documents} />
                        </>
                    )}
                </ul>
            </nav>

            {/* Footer */}
            <div className={`p-4 border-t ${isDefaultTheme ? 'border-slate-800' : 'border-gray-50 dark:border-slate-800'}`}>
                <button
                    onClick={logout}
                    className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl hover:bg-red-600 hover:text-white transition-all duration-300 text-sm font-bold shadow-sm ${isDefaultTheme ? 'bg-slate-800 text-slate-300' : 'bg-gray-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
