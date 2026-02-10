import React from 'react';
import { X, Sun, Moon, Layout, Paintbrush, Layers } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { themeColors } from '../utils/themeColors';

const SettingsPanel = ({ isOpen, onClose }) => {
    const {
        theme,
        setThemeMode,
        setThemeContrast,
        setPrimaryColor,
        setSidebarCaption,
        setThemeLayout,
        setMenuOrientation
    } = useTheme();

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Settings Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-[380px] bg-white dark:bg-[#1a1a1a] shadow-2xl z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/10">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-500 dark:text-white" />
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto h-[calc(100%-80px)] p-6 space-y-8 scrollbar-hide">

                    {/* Theme Mode */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Theme Mode</h3>
                        <p className="text-xs text-xl text-gray-400 mb-4 font-extrabold font-serif">Choose theme mode</p>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                onClick={() => setThemeMode('light')}
                                className={`p-4 rounded-xl border-2 transition-all ${theme.themeMode === 'light'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <Sun className={`w-6 h-6 mx-auto mb-2 ${theme.themeMode === 'light' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`} />
                                <p className={`text-xs font-semibold ${theme.themeMode === 'light' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Light</p>
                            </button>
                            <button
                                onClick={() => setThemeMode('dark')}
                                className={`p-4 rounded-xl border-2 transition-all ${theme.themeMode === 'dark'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <Moon className={`w-6 h-6 mx-auto mb-2 ${theme.themeMode === 'dark' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`} />
                                <p className={`text-xs font-semibold ${theme.themeMode === 'dark' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Dark</p>
                            </button>
                            <button
                                onClick={() => setThemeMode('default')}
                                className={`p-4 rounded-xl border-2 transition-all ${theme.themeMode === 'default'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <Layout className={`w-6 h-6 mx-auto mb-2 ${theme.themeMode === 'default' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`} />
                                <p className={`text-xs font-semibold ${theme.themeMode === 'default' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Default</p>
                            </button>
                        </div>
                    </div>

                    {/* Theme Contrast */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Theme Contrast</h3>
                        <p className="text-xs text-gray-400 mb-4">Choose theme contrast/shadow</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setThemeContrast('contrast')}
                                className={`p-4 rounded-xl border-2 transition-all ${theme.themeContrast === 'contrast'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <Paintbrush className={`w-6 h-6 mx-auto mb-2 ${theme.themeContrast === 'contrast' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`} />
                                <p className={`text-xs font-semibold ${theme.themeContrast === 'contrast' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Contrast</p>
                            </button>
                            <button
                                onClick={() => setThemeContrast('shadow')}
                                className={`p-4 rounded-xl border-2 transition-all ${theme.themeContrast === 'shadow'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <Layers className={`w-6 h-6 mx-auto mb-2 ${theme.themeContrast === 'shadow' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`} />
                                <p className={`text-xs font-semibold ${theme.themeContrast === 'shadow' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Shadow</p>
                            </button>
                        </div>
                    </div>

                    {/* Custom Theme */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Custom Theme</h3>
                        <p className="text-xs text-gray-400 mb-4">Choose your primary theme color</p>
                        <div className="grid grid-cols-4 gap-3">
                            {Object.entries(themeColors).map(([key, color]) => (
                                <button
                                    key={key}
                                    onClick={() => setPrimaryColor(key)}
                                    className={`h-12 rounded-xl border-2 transition-all flex items-center justify-center ${theme.primaryColor === key
                                        ? 'border-slate-400 dark:border-white scale-110 shadow-lg'
                                        : 'border-transparent hover:scale-105'
                                        }`}
                                    style={{ backgroundColor: color.primary }}
                                    title={color.name}
                                >
                                    {theme.primaryColor === key && (
                                        <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar Caption */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Sidebar Caption</h3>
                        <p className="text-xs text-gray-400 mb-4">Select your sidebar caption</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setSidebarCaption(true)}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.sidebarCaption
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-2 mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 bg-slate-400 dark:bg-white/30 rounded" />
                                        <div className="w-12 h-2 bg-slate-400 dark:bg-white/30 rounded" />
                                    </div>
                                </div>
                                <p className={`text-xs font-semibold ${theme.sidebarCaption ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Show Caption</p>
                            </button>
                            <button
                                onClick={() => setSidebarCaption(false)}
                                className={`p-3 rounded-xl border-2 transition-all ${!theme.sidebarCaption
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-2 mb-2">
                                    <div className="flex flex-col gap-2">
                                        <div className="w-3 h-3 bg-slate-400 dark:bg-white/30 rounded mx-auto" />
                                    </div>
                                </div>
                                <p className={`text-xs font-semibold ${!theme.sidebarCaption ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Hide Caption</p>
                            </button>
                        </div>
                    </div>

                    {/* Theme Layout */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Theme Layout</h3>
                        <p className="text-xs text-gray-400 mb-4">Choose your layout</p>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                onClick={() => setThemeLayout('default')}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.themeLayout === 'default'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded p-2 mb-2 h-12 flex">
                                    <div className="w-4 bg-slate-400 dark:bg-white/30 rounded-l" />
                                    <div className="flex-1 bg-slate-200 dark:bg-white/10 rounded-r" />
                                </div>
                                <p className={`text-xs font-semibold ${theme.themeLayout === 'default' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Default</p>
                            </button>
                            <button
                                onClick={() => setThemeLayout('leftDrawer')}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.themeLayout === 'leftDrawer'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded p-2 mb-2 h-12 flex">
                                    <div className="w-6 bg-slate-400 dark:bg-white/30 rounded-l" />
                                    <div className="flex-1 bg-slate-200 dark:bg-white/10 rounded-r" />
                                </div>
                                <p className={`text-xs font-semibold ${theme.themeLayout === 'leftDrawer' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Drawer</p>
                            </button>
                            <button
                                onClick={() => setThemeLayout('rtl')}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.themeLayout === 'rtl'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded p-2 mb-2 h-12 flex">
                                    <div className="flex-1 bg-slate-200 dark:bg-white/10 rounded-l" />
                                    <div className="w-4 bg-slate-400 dark:bg-white/30 rounded-r" />
                                </div>
                                <p className={`text-xs font-semibold ${theme.themeLayout === 'rtl' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>RTL</p>
                            </button>
                        </div>
                    </div>

                    {/* Menu Orientation */}
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Menu Orientation</h3>
                        <p className="text-xs text-gray-400 mb-4">Choose vertical or horizontal menu</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setMenuOrientation('vertical')}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.menuOrientation === 'vertical'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded p-2 mb-2 h-12 flex">
                                    <div className="w-4 bg-slate-400 dark:bg-white/30 rounded-l" />
                                    <div className="flex-1 bg-slate-200 dark:bg-white/10 rounded-r" />
                                </div>
                                <p className={`text-xs font-semibold ${theme.menuOrientation === 'vertical' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Vertical</p>
                            </button>
                            <button
                                onClick={() => setMenuOrientation('horizontal')}
                                className={`p-3 rounded-xl border-2 transition-all ${theme.menuOrientation === 'horizontal'
                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                    : 'border-gray-100 dark:border-white/10 hover:border-gray-200 dark:hover:border-white/20'
                                    }`}
                            >
                                <div className="bg-gray-100 dark:bg-white/5 rounded p-2 mb-2 h-12 flex flex-col">
                                    <div className="h-3 bg-slate-400 dark:bg-white/30 rounded-t" />
                                    <div className="flex-1 bg-slate-200 dark:bg-white/10 rounded-b" />
                                </div>
                                <p className={`text-xs font-semibold ${theme.menuOrientation === 'horizontal' ? 'text-[var(--color-primary)]' : 'text-slate-700 dark:text-white'}`}>Horizontal</p>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SettingsPanel;
