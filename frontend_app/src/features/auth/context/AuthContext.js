import React, { createContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
//import { GOOGLE_WEB_CLIENT_ID, GOOGLE_DEV_CLIENT_ID, BACKEND_URI } from '@env';
import { GOOGLE_WEB_CLIENT_ID_DEBUG, GOOGLE_WEB_CLIENT_ID_RELEASE, BACKEND_URI } from '@env';
import client from '../../../services/apiClient';
import { useToast } from '../../../context/ToastContext';
import { io } from 'socket.io-client';

const SOCKET_URL = BACKEND_URI.replace('/api', '');

GoogleSignin.configure({
    // Automatically uses the correct Web Client ID based on the build type (Debug vs Release APK)
    //webClientId: __DEV__ ? GOOGLE_WEB_CLIENT_ID_DEBUG : GOOGLE_WEB_CLIENT_ID_RELEASE, 
   
    webClientId: __DEV__ 
    ? GOOGLE_WEB_CLIENT_ID_DEBUG 
    : GOOGLE_WEB_CLIENT_ID_RELEASE,
    offlineAccess: true,
});

const AuthContext = createContext();

import { AppState } from 'react-native';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { showToast } = useToast();

    useEffect(() => {
        checkUserLoggedIn();

        // Auto-refresh when app comes to foreground
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (nextAppState === 'active') {
                checkUserLoggedIn();
            }
        });

        return () => {
            subscription.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const socket = useRef(null);

    // Socket.io Real-time Sync
    useEffect(() => {
        if (user && !socket.current) {
            socket.current = io(SOCKET_URL, {
                transports: ['websocket'], // Faster for mobile
            });
            
            socket.current.on('connect', () => {
                socket.current.emit('join', user._id);
            });

            socket.current.on('USER_UPDATED', async (updatedUser) => {
                const mergedUser = { ...user, ...updatedUser };
                await AsyncStorage.setItem('user', JSON.stringify(mergedUser));
                setUser(mergedUser);
                showToast("Profile Sync: Updated remotely", "info", 3000);
            });
        }

        return () => {
            if (socket.current) {
                socket.current.disconnect();
                socket.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const checkUserLoggedIn = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            if (storedToken) {
                setToken(storedToken);
                const res = await client.get('/auth/me');
                if (res.data.success) {
                    setUser(res.data.data);
                } else {
                    await AsyncStorage.removeItem('token');
                    setToken(null);
                    setUser(null);
                }
            }
        } catch (err) {
            console.error("Check user error", err);
            
            // Modern Error Handling for Connection Failure
            if (err.message === 'Network Error' || !err.response) {
                showToast("System Connection Syncing...", "info", 3000);
                setLoading(false);
                return;
            }

            await AsyncStorage.removeItem('token');
            setToken(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async ({ email, password, role }) => {
        setError(null);
        try {
            const res = await client.post('/auth/login', { email, password, role });
            
            if (res.data.selectionRequired) {
                return { selectionRequired: true, roles: res.data.roles };
            }

            if (res.data.success) {
                await AsyncStorage.setItem('token', res.data.token);
                setToken(res.data.token);
                // Ensure we store stringified user for other components if they read raw storage
                await AsyncStorage.setItem('user', JSON.stringify(res.data.user)); 
                setUser(res.data.user);
                return { success: true, user: res.data.user };
            }
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Login failed';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        }
    };

    const loginWithGoogle = async (idToken, role = null) => {
        setError(null);
        try {
            const res = await client.post('/auth/google', { token: idToken, role });
            
            if (res.data.selectionRequired) {
                return { selectionRequired: true, roles: res.data.roles };
            }

            if (res.data.success) {
                await AsyncStorage.setItem('token', res.data.token);
                setToken(res.data.token);
                await AsyncStorage.setItem('user', JSON.stringify(res.data.user)); 
                setUser(res.data.user);
                return { success: true, user: res.data.user };
            }
        } catch (err) {
             if (!err.response) {
                 showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                 return { success: false, error: 'Server Connection Failed' };
             }
             const errorMsg = err.response?.data?.error || 'Google Login failed';
             setError(errorMsg);
             return { success: false, error: errorMsg };
        }
    };

    const register = async (userData) => {
        setError(null);
        try {
            const res = await client.post('/auth/register', userData);
            if (res.data.success) {
                return { success: true };
            }
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Registration failed';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        }
    };

    const verifyEmail = async (email, otp) => {
        setError(null);
        try {
            const res = await client.post('/auth/verifyemail', { email, otp });
            if (res.data.success) {
                await AsyncStorage.setItem('token', res.data.token);
                setToken(res.data.token);
                await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
                setUser(res.data.user);
                return { success: true, user: res.data.user };
            }
        } catch (err) {
             if (!err.response) {
                 showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                 return { success: false, error: 'Server Connection Failed' };
             }
             const errorMsg = err.response?.data?.error || 'Verification failed';
             setError(errorMsg);
             return { success: false, error: errorMsg };
        }
    };

    const forgotPassword = async (email) => {
        setError(null);
        try {
            const res = await client.post('/auth/forgotpassword', { email });
            return { success: true, data: res.data };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Failed to send OTP';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        }
    };

    const resetPassword = async (email, otp, password) => {
        setError(null);
        try {
            const res = await client.put('/auth/resetpassword', { email, otp, password });
            if (res.data.success) {
                await AsyncStorage.setItem('token', res.data.token);
                setToken(res.data.token);
                await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
                setUser(res.data.user);
                return { success: true };
            }
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Reset password failed';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        }
    };

    const updateProfile = async (userData) => {
        try {
            const res = await client.put('/auth/updatedetails', userData);
            if (res.data.success) {
                const updatedUser = res.data.data;
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                return { success: true, user: updatedUser };
            }
            return { success: false, error: 'Update failed' };
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Profile update failed';
            return { success: false, error: errorMsg };
        }
    };

    const logout = async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, loginWithGoogle, register, verifyEmail, forgotPassword, resetPassword, updateProfile, logout, loading, error }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
