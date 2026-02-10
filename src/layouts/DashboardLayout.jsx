import { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { Settings, Menu, Bell, Maximize, Globe, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/layout/Sidebar';
import SettingsPanel from '../components/SettingsPanel';
import EmployeeProfile from '../pages/admin/EmployeeProfile';
import NotificationBell from '../components/common/NotificationBell';
import config from '../config/env';

const DashboardLayout = ({ role }) => {
    const { user } = useAuth();
    const [isSettingsPanelOpen, setIsSettingsPanelOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Draggable Settings Button State
    const [yPosition, setYPosition] = useState(() => {
        return parseInt(localStorage.getItem('theme-button-y')) || 150;
    });
    const [isDragging, setIsDragging] = useState(false);
    const dragRef = useRef({ startY: 0, startPos: 0, moved: false });

    useEffect(() => {
        const onMouseMove = (e) => {
            if (!isDragging) return;

            // Threshold for distinguishing drag vs click
            if (Math.abs(e.clientY - dragRef.current.startY) > 5) {
                dragRef.current.moved = true;
            }

            const delta = e.clientY - dragRef.current.startY;
            let newY = dragRef.current.startPos + delta;

            // Constrain within viewport (top header area to bottom edge)
            const minTop = 80;
            const maxBottom = window.innerHeight - 60;
            newY = Math.max(minTop, Math.min(newY, maxBottom));

            setYPosition(newY);
        };

        const onMouseUp = () => {
            if (isDragging) {
                setIsDragging(false);
                localStorage.setItem('theme-button-y', yPosition);
            }
        };

        if (isDragging) {
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [isDragging, yPosition]);

    const handleMouseDown = (e) => {
        // Only allow left click drag
        if (e.button !== 0) return;
        setIsDragging(true);
        dragRef.current.startY = e.clientY;
        dragRef.current.startPos = yPosition;
        dragRef.current.moved = false;
    };

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    return (
        <div className="flex h-screen bg-[#f8fafc] dark:bg-[#0f0f0f] transition-colors duration-300">
            {/* Desktop Sidebar (hidden on mobile) */}
            <div className={`hidden lg:flex z-40 transition-all duration-500 ${isDragging ? 'pointer-events-none select-none' : ''}`}>
                <Sidebar />
            </div>

            {/* Mobile Sidebar (Fixed Overlay) */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <Sidebar isMobile={true} onClose={() => setIsMobileMenuOpen(false)} />
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
                {/* Header */}
                <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-100 dark:border-slate-700 p-4 flex justify-between items-center transition-colors duration-300 relative z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <h3 className="font-semibold text-gray-800 dark:text-white capitalize">{role} Portal</h3>
                    </div>

                    {/* Right Side Icons & Avatar */}
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 rounded-full transition-colors" title="Language">
                            <Globe className="w-5 h-5" />
                        </button>
                        <NotificationBell />
                        <button onClick={toggleFullScreen} className="p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 rounded-full transition-colors" title="Fullscreen">
                            <Maximize className="w-5 h-5" />
                        </button>

                        <button
                            onClick={() => {
                                if (user?.role === 'admin') return;
                                setIsProfileOpen(true);
                            }}
                            className={`ml-2 relative group focus:outline-none ${user?.role === 'admin' ? 'cursor-default' : ''}`}
                            title={user?.role === 'admin' ? 'Admin Account' : 'View Profile'}
                        >
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md ring-2 ring-transparent hover:ring-[var(--color-primary)] transition-all">
                                {user?.profileImage ? (
                                    <img
                                        src={user.profileImage.startsWith('http') ? user.profileImage : `${config.FILE_URL}/${user.profileImage}`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-[var(--color-primary)] text-white flex items-center justify-center font-bold text-xl">
                                        {user?.name?.charAt(0) || 'U'}
                                    </div>
                                )}
                            </div>
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 bg-gray-100 dark:bg-slate-900 transition-colors duration-300 relative">
                    <Outlet />
                </main>

                {/* Profile Slide-over */}
                {isProfileOpen && (
                    <div className="fixed inset-0 z-[60] overflow-hidden">
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsProfileOpen(false)} />

                        <div className="absolute inset-y-0 right-0 max-w-[650px] w-full bg-white dark:bg-slate-900 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col h-full rounded-l-[40px] overflow-hidden border-l border-gray-100 dark:border-slate-800">
                            <div className="absolute top-6 right-6 z-50">
                                <button
                                    onClick={() => setIsProfileOpen(false)}
                                    className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md transition-all border border-white/20 shadow-sm group"
                                >
                                    <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-hidden h-full">
                                <EmployeeProfile overrideId="me" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating Settings Button */}
            <button
                onMouseDown={handleMouseDown}
                onClick={(e) => {
                    if (dragRef.current.moved) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }
                    setIsSettingsPanelOpen(true);
                }}
                className={`fixed right-6 w-12 h-12 bg-[var(--color-primary,#8b5cf6)] hover:bg-[var(--color-primary-dark,#7c3aed)] text-white rounded-full shadow-lg flex items-center justify-center z-30 transition-transform hover:scale-110 ${isDragging ? 'cursor-grabbing scale-110 ring-4 ring-white/50' : 'cursor-grab px-0 transition-all duration-300'}`}
                style={{
                    top: `${yPosition}px`,
                    bottom: 'auto',
                    transitionProperty: isDragging ? 'none' : 'all'
                }}
                title="Theme Settings"
            >
                <Settings className={`w-5 h-5 ${isDragging ? 'rotate-90' : ''} transition-transform duration-500`} />
            </button>

            {/* Settings Panel */}
            <SettingsPanel
                isOpen={isSettingsPanelOpen}
                onClose={() => setIsSettingsPanelOpen(false)}
            />
        </div>
    );
};

export default DashboardLayout;
