/**
 * Theme Color Palettes
 * Defines all available color schemes for the theme selector
 */

export const themeColors = {
    blue: {
        name: 'Blue',
        primary: '#3b82f6',
        light: '#60a5fa',
        dark: '#2563eb',
        gradient: 'from-blue-500 to-blue-600'
    },
    purple: {
        name: 'Purple',
        primary: '#8b5cf6',
        light: '#a78bfa',
        dark: '#7c3aed',
        gradient: 'from-purple-500 to-purple-600'
    },
    orange: {
        name: 'Orange',
        primary: '#f97316',
        light: '#fb923c',
        dark: '#ea580c',
        gradient: 'from-orange-500 to-orange-600'
    },
    green: {
        name: 'Green',
        primary: '#10b981',
        light: '#34d399',
        dark: '#059669',
        gradient: 'from-green-500 to-green-600'
    },
    teal: {
        name: 'Teal',
        primary: '#14b8a6',
        light: '#2dd4bf',
        dark: '#0d9488',
        gradient: 'from-teal-500 to-teal-600'
    },
    indigo: {
        name: 'Indigo',
        primary: '#6366f1',
        light: '#818cf8',
        dark: '#4f46e5',
        gradient: 'from-indigo-500 to-indigo-600'
    },
    pink: {
        name: 'Pink',
        primary: '#ec4899',
        light: '#f472b6',
        dark: '#db2777',
        gradient: 'from-pink-500 to-pink-600'
    },
    cyan: {
        name: 'Cyan',
        primary: '#06b6d4',
        light: '#22d3ee',
        dark: '#0891b2',
        gradient: 'from-cyan-500 to-cyan-600'
    }
};

/**
 * Default theme settings
 * 'default' mode restores the original HRMS appearance
 */
export const defaultTheme = {
    themeMode: 'default',
    themeContrast: 'shadow',
    primaryColor: 'purple',
    sidebarCaption: true,
    themeLayout: 'default',
    menuOrientation: 'vertical'
};

/**
 * Helper to convert hex to rgb triplet
 */
const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}` : null;
};

/**
 * Apply color to CSS custom properties
 */
export const applyThemeColor = (colorKey) => {
    const color = themeColors[colorKey];
    if (!color) return;

    const root = document.documentElement;
    root.style.setProperty('--color-primary', color.primary);
    root.style.setProperty('--color-primary-light', color.light);
    root.style.setProperty('--color-primary-dark', color.dark);

    // Add RGB variations for Tailwind opacity support
    const rgb = hexToRgb(color.primary);
    const rgbLight = hexToRgb(color.light);
    const rgbDark = hexToRgb(color.dark);

    if (rgb) root.style.setProperty('--color-primary-rgb', rgb);
    if (rgbLight) root.style.setProperty('--color-primary-light-rgb', rgbLight);
    if (rgbDark) root.style.setProperty('--color-primary-dark-rgb', rgbDark);
};
