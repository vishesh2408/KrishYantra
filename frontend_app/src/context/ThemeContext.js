import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config';

const ThemeContext = createContext();

const THEME_COLORS = {
    light: {
        background: '#F8FAFC',
        surface: '#FFFFFF',
        text: '#0F172A',
        textSecondary: '#64748B',
        primary: '#10B981',
        primaryLight: '#D1FAE5',
        card: '#FFFFFF',
        border: '#E2E8F0',
        inputBg: '#F1F5F9',
        danger: '#EF4444',
        warning: '#F59E0B',
        statusBar: 'dark-content',
    },
    dark: {
        background: '#0F172A',
        surface: '#1E293B',
        text: '#F8FAFC',
        textSecondary: '#94A3B8',
        primary: '#34D399',
        primaryLight: '#064E3B',
        card: '#1E293B',
        border: '#334155',
        inputBg: '#334155',
        danger: '#F87171',
        warning: '#FBBF24',
        statusBar: 'light-content',
    }
};

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState('light');
    const [isLoading, setIsLoading] = useState(true);

    // Load from cache first, then sync from DB
    useEffect(() => {
        const loadTheme = async () => {
            try {
                // 1. Load from cache (instant)
                const cached = await AsyncStorage.getItem('krisyantra-theme');
                if (cached) setTheme(cached);

                // 2. Sync from DB (source of truth)
                const token = await AsyncStorage.getItem('token');
                if (token) {
                    const res = await axios.get(`${API_URL}/settings`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (res.data.success && res.data.data?.theme) {
                        setTheme(res.data.data.theme);
                        await AsyncStorage.setItem('krisyantra-theme', res.data.data.theme);
                    }
                }
            } catch (err) {
                console.log('Theme sync failed, using cache:', err.message);
            } finally {
                setIsLoading(false);
            }
        };
        loadTheme();
    }, []);

    const toggleTheme = useCallback(async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);

        try {
            // Save to cache
            await AsyncStorage.setItem('krisyantra-theme', newTheme);

            // Save to DB
            const token = await AsyncStorage.getItem('token');
            if (token) {
                await axios.put(`${API_URL}/settings`,
                    { theme: newTheme },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
        } catch (err) {
            console.log('Theme save error:', err.message);
        }
    }, [theme]);

    const isDark = theme === 'dark';
    const colors = THEME_COLORS[theme];

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark, colors, isLoading }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export default ThemeContext;
