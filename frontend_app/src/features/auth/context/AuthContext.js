import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '@env';
import client from '../../../services/apiClient';
import { useToast } from '../../../context/ToastContext';

GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID, 
});

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { showToast } = useToast();

    useEffect(() => {
        checkUserLoggedIn();
    }, []);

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
                showToast("System Core Offline. Retrying secure connection...", "error", 5000);
                // Don't clear session on network error, server might be transiently down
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

    const logout = async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, loginWithGoogle, register, verifyEmail, forgotPassword, resetPassword, logout, loading, error }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
