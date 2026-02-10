import React, { createContext, useState, useEffect } from 'react';
import { defaultTheme, applyThemeColor } from '../utils/themeColors';

export const ThemeContext = createContext();

const STORAGE_KEY = 'themePreferences';

export const ThemeProvider = ({ children }) => {
    // Load initial theme from localStorage or use defaults
    const loadTheme = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : defaultTheme;
        } catch (error) {
            console.error('Failed to load theme preferences:', error);
            return defaultTheme;
        }
    };

    const [theme, setTheme] = useState(loadTheme);

    // Save theme to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
        } catch (error) {
            console.error('Failed to save theme preferences:', error);
        }
    }, [theme]);

    // Apply theme mode (dark/light/default) to html and body
    useEffect(() => {
        const root = document.documentElement;
        const body = document.body;

        const applyMode = (mode) => {
            // Clean up previous states
            root.classList.remove('dark');
            body.classList.remove('dark');
            root.removeAttribute('data-theme');
            root.style.colorScheme = 'light';

            if (mode === 'dark') {
                root.classList.add('dark');
                body.classList.add('dark');
                root.style.colorScheme = 'dark';
            } else if (mode === 'default') {
                root.setAttribute('data-theme', 'default');
            } else if (mode === 'light') {
                // Already light by default
            }
        };

        applyMode(theme.themeMode);

    }, [theme.themeMode]);

    // Apply primary color
    useEffect(() => {
        applyThemeColor(theme.primaryColor);
    }, [theme.primaryColor]);

    // Apply contrast mode
    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-contrast', theme.themeContrast);
    }, [theme.themeContrast]);

    // Apply layout direction (RTL)
    useEffect(() => {
        const root = document.documentElement;
        if (theme.themeLayout === 'rtl') {
            root.setAttribute('dir', 'rtl');
        } else {
            root.setAttribute('dir', 'ltr');
        }
    }, [theme.themeLayout]);

    // Theme update functions
    const setThemeMode = (mode) => {
        setTheme(prev => ({ ...prev, themeMode: mode }));
    };

    const setThemeContrast = (contrast) => {
        setTheme(prev => ({ ...prev, themeContrast: contrast }));
    };

    const setPrimaryColor = (color) => {
        setTheme(prev => ({ ...prev, primaryColor: color }));
    };

    const setSidebarCaption = (show) => {
        setTheme(prev => ({ ...prev, sidebarCaption: show }));
    };

    const setThemeLayout = (layout) => {
        setTheme(prev => ({ ...prev, themeLayout: layout }));
    };

    const setMenuOrientation = (orientation) => {
        setTheme(prev => ({ ...prev, menuOrientation: orientation }));
    };

    const resetTheme = () => {
        setTheme(defaultTheme);
    };

    const value = {
        theme,
        setThemeMode,
        setThemeContrast,
        setPrimaryColor,
        setSidebarCaption,
        setThemeLayout,
        setMenuOrientation,
        resetTheme
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};
