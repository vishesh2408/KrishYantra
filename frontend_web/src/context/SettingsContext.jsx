import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SettingsContext = createContext();

const DEFAULT_SETTINGS = {
    // Location
    defaultLocation: { lat: 31.226, lon: 75.772, name: 'Phagwara, India' },
    autoDetectLocation: true,

    // Security
    twoFactorEnabled: false,
    sessionTimeout: 30,
    loginNotifications: true,

    // Notifications
    weatherAlerts: true,
    marketUpdates: true,
    cropReminders: true,

    // General
    temperatureUnit: 'celsius',
    language: 'en',
};

// Cache key for localStorage (fast initial load)
const CACHE_KEY = 'krisyantra-settings-cache';

export const SettingsProvider = ({ children }) => {
    // Load from cache first for instant display
    const [settings, setSettings] = useState(() => {
        try {
            const cached = localStorage.getItem(CACHE_KEY);
            return cached ? { ...DEFAULT_SETTINGS, ...JSON.parse(cached) } : DEFAULT_SETTINGS;
        } catch {
            return DEFAULT_SETTINGS;
        }
    });
    const [isLoaded, setIsLoaded] = useState(false);

    // Get auth token
    const getToken = useCallback(() => {
        return localStorage.getItem('token');
    }, []);

    // Fetch settings from database on mount
    useEffect(() => {
        const fetchSettings = async () => {
            const token = getToken();
            if (!token) {
                setIsLoaded(true);
                return;
            }

            try {
                const res = await axios.get(`${API_URL}/settings`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success && res.data.data) {
                    const dbSettings = { ...DEFAULT_SETTINGS, ...res.data.data };
                    setSettings(dbSettings);
                    // Update localStorage cache
                    localStorage.setItem(CACHE_KEY, JSON.stringify(dbSettings));
                }
            } catch (err) {
                console.log('Settings fetch failed, using cached/defaults:', err.message);
            } finally {
                setIsLoaded(true);
            }
        };
        fetchSettings();
    }, [getToken]);

    // Save a setting to database + cache
    const updateSetting = useCallback(async (key, value) => {
        setSettings(prev => {
            const updated = { ...prev, [key]: value };
            localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
            return updated;
        });

        // Persist to database
        const token = getToken();
        if (token) {
            try {
                await axios.put(`${API_URL}/settings`,
                    { [key]: value },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                console.warn('Failed to save setting to DB:', err.message);
            }
        }
    }, [getToken]);

    // Update location specifically
    const updateLocation = useCallback(async (location) => {
        setSettings(prev => {
            const updated = { ...prev, defaultLocation: location };
            localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
            return updated;
        });

        const token = getToken();
        if (token) {
            try {
                await axios.put(`${API_URL}/settings`,
                    { defaultLocation: location },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                console.warn('Failed to save location to DB:', err.message);
            }
        }
    }, [getToken]);

    // Reset settings in DB + cache
    const resetSettings = useCallback(async () => {
        setSettings(DEFAULT_SETTINGS);
        localStorage.removeItem(CACHE_KEY);

        const token = getToken();
        if (token) {
            try {
                await axios.delete(`${API_URL}/settings`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } catch (err) {
                console.warn('Failed to reset settings in DB:', err.message);
            }
        }
    }, [getToken]);

    return (
        <SettingsContext.Provider value={{
            settings,
            isLoaded,
            updateSetting,
            updateLocation,
            resetSettings,
        }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) throw new Error('useSettings must be used within SettingsProvider');
    return context;
};

export default SettingsContext;
