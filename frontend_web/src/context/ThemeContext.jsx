import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        // 1. Check localStorage cache first (instant)
        const cached = localStorage.getItem('krisyantra-theme');
        if (cached) return cached;
        // 2. Check system preference
        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
        return 'light';
    });

    // Sync theme from DB on mount (if logged in)
    useEffect(() => {
        const syncFromDB = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const res = await axios.get(`${API_URL}/settings`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success && res.data.data?.theme) {
                    setTheme(res.data.data.theme);
                    localStorage.setItem('krisyantra-theme', res.data.data.theme);
                }
            } catch {
                // Silently use cached theme
            }
        };
        syncFromDB();
    }, []);

    // Apply theme class to document
    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('krisyantra-theme', theme);
    }, [theme]);

    const toggleTheme = useCallback(async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);

        // Save to DB
        const token = localStorage.getItem('token');
        if (token) {
            try {
                await axios.put(`${API_URL}/settings`,
                    { theme: newTheme },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch {
                // Cache already saved, DB sync will happen later
            }
        }
    }, [theme]);

    const isDark = theme === 'dark';

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};

export default ThemeContext;
