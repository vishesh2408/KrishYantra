import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config';

const SettingsContext = createContext();

const DEFAULT_SETTINGS = {
    // Location
    defaultLocation: { lat: 31.226, lon: 75.772, name: 'Phagwara, India' },
    autoDetectLocation: true,

    // Security
    biometricLock: false,
    twoFactorEnabled: false,
    sessionTimeout: 30,
    loginNotifications: true,

    // Notifications
    weatherAlerts: true,
    marketUpdates: true,
    cropReminders: true,
    pushNotifications: true,

    // General
    temperatureUnit: 'celsius',
    language: 'en',
};

const CACHE_KEY = 'krisyantra-settings-cache';

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [isLoaded, setIsLoaded] = useState(false);

    // Get auth token from AsyncStorage
    const getToken = useCallback(async () => {
        try {
            return await AsyncStorage.getItem('token');
        } catch {
            return null;
        }
    }, []);

    // Load from cache first, then sync from DB
    useEffect(() => {
        const loadSettings = async () => {
            try {
                // 1. Load from local cache (instant)
                const cached = await AsyncStorage.getItem(CACHE_KEY);
                if (cached) {
                    setSettings(prev => ({ ...prev, ...JSON.parse(cached) }));
                }

                // 2. Fetch from database (source of truth)
                const token = await getToken();
                if (token) {
                    const res = await axios.get(`${API_URL}/settings`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (res.data.success && res.data.data) {
                        const dbSettings = { ...DEFAULT_SETTINGS, ...res.data.data };
                        setSettings(dbSettings);
                        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(dbSettings));
                    }
                }
            } catch (err) {
                console.log('Settings load failed, using cache/defaults:', err.message);
            } finally {
                setIsLoaded(true);
            }
        };
        loadSettings();
    }, [getToken]);

    // Save setting to DB + cache
    const updateSetting = useCallback(async (key, value) => {
        setSettings(prev => {
            const updated = { ...prev, [key]: value };
            // Update cache in background
            AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated)).catch(() => {});
            return updated;
        });

        // Persist to database
        try {
            const token = await getToken();
            if (token) {
                await axios.put(`${API_URL}/settings`,
                    { [key]: value },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
        } catch (err) {
            console.warn('Failed to save setting to DB:', err.message);
        }
    }, [getToken]);

    // Update location
    const updateLocation = useCallback(async (location) => {
        setSettings(prev => {
            const updated = { ...prev, defaultLocation: location };
            AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated)).catch(() => {});
            return updated;
        });

        try {
            const token = await getToken();
            if (token) {
                await axios.put(`${API_URL}/settings`,
                    { defaultLocation: location },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }
        } catch (err) {
            console.warn('Failed to save location to DB:', err.message);
        }
    }, [getToken]);

    // Reset settings
    const resetSettings = useCallback(async () => {
        setSettings(DEFAULT_SETTINGS);
        try {
            await AsyncStorage.removeItem(CACHE_KEY);
            const token = await getToken();
            if (token) {
                await axios.delete(`${API_URL}/settings`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
        } catch (err) {
            console.warn('Failed to reset settings in DB:', err.message);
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
