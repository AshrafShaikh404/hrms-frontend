import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ConfirmModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = "Are you sure?",
    message = "This action cannot be undone.",
    confirmText = "Confirm",
    cancelText = "Cancel",
    type = "danger", // danger, warning, info
    showInput = false,
    inputPlaceholder = "Type here..."
}) => {
    const [inputValue, setInputValue] = useState('');

    const colors = {
        danger: {
            bg: "bg-red-50 dark:bg-red-500/10",
            icon: "text-red-600 dark:text-red-400",
            button: "bg-red-600 hover:bg-red-700 text-white shadow-red-200 dark:shadow-none",
            border: "border-red-100 dark:border-red-500/20"
        },
        warning: {
            bg: "bg-amber-50 dark:bg-amber-500/10",
            icon: "text-amber-600 dark:text-amber-400",
            button: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200 dark:shadow-none",
            border: "border-amber-100 dark:border-amber-500/20"
        },
        info: {
            bg: "bg-indigo-50 dark:bg-indigo-500/10",
            icon: "text-indigo-600 dark:text-indigo-400",
            button: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 dark:shadow-none",
            border: "border-indigo-100 dark:border-indigo-500/20"
        }
    };

    const currentColors = colors[type] || colors.danger;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />

                    {/* Modal Container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-700"
                    >
                        <div className="p-8">
                            <div className="flex items-center gap-4 mb-6">
                                <div className={`w-12 h-12 rounded-xl ${currentColors.bg} border ${currentColors.border} flex items-center justify-center shrink-0`}>
                                    {type === 'danger' && (
                                        <svg className={`w-6 h-6 ${currentColors.icon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    )}
                                    {type === 'warning' && (
                                        <svg className={`w-6 h-6 ${currentColors.icon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                    )}
                                    {type === 'info' && (
                                        <svg className={`w-6 h-6 ${currentColors.icon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{title}</h3>
                                    <div className="w-8 h-1 bg-[var(--color-primary)] mt-1 rounded-full"></div>
                                </div>
                            </div>

                            <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed mb-8">
                                {message}
                            </p>

                            {showInput && (
                                <div className="mt-4 mb-8">
                                    <textarea
                                        className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl p-3 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none dark:text-white"
                                        rows="3"
                                        placeholder={inputPlaceholder}
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={() => {
                                        setInputValue('');
                                        onClose();
                                    }}
                                    className="flex-1 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                                >
                                    {cancelText}
                                </button>
                                <button
                                    onClick={() => {
                                        onConfirm(showInput ? inputValue : true);
                                        setInputValue('');
                                        onClose();
                                    }}
                                    className={`flex-1 px-6 py-3 rounded-xl ${currentColors.button} font-bold shadow-lg transition-all active:scale-95`}
                                >
                                    {confirmText}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmModal;
