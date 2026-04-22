import React, { createContext, useState, useEffect, useRef } from 'react';
import authService from '../services/authService';
import { useToast } from '../../../context/ToastContext';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = API_URL.replace('/api', ''); // Default backend URL

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { showToast } = useToast();

    // Check if user is logged in
    const checkUserLoggedIn = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const res = await authService.getCurrentUser();
                setUser(res.data.data);
            } catch (err) {
                console.error("Auth check failed:", err);
                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        checkUserLoggedIn();

        // Focus Revalidation
        const handleFocus = () => {
            if (document.visibilityState === 'visible') {
                checkUserLoggedIn();
            }
        };

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleFocus);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleFocus);
        };
    }, []);

    const socket = useRef(null);

    // Socket.io Real-time Sync
    useEffect(() => {
        // Only initialize if we have a user and no socket exists
        if (user && !socket.current) {
            socket.current = io(SOCKET_URL, {
                transports: ['websocket'],
                autoConnect: true
            });
            
            socket.current.on('connect', () => {
                socket.current.emit('join', user._id);
            });

            socket.current.on('USER_UPDATED', (updatedUser) => {
                setUser(prev => ({
                    ...prev,
                    ...updatedUser
                }));
                showToast("Profile information synced", "info");
            });
        }

        // Cleanup: Only disconnect if the USER log out (user becomes null)
        return () => {
            if (!user && socket.current) {
                socket.current.disconnect();
                socket.current = null;
            }
        };
    }, [user?._id]); // Only re-run if the logged-in user changes

    // Register User
    const register = async (userData) => {
        setLoading(true);
        setError(null);
        try {
            await authService.register(userData);
            // Don't log in yet, wait for verification
            setLoading(false);
            return { success: true };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Registration failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Verify Email
    const verifyEmail = async (email, otp) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.verifyEmail({ email, otp });
            const newToken = res.data.token;
            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(res.data.user);
            setLoading(false);
            return { success: true };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Verification failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Login User
    const login = async (userData) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.login(userData);
            const newToken = res.data.token;

            // Handle role selection scenario
            if (res.data.selectionRequired) {
                setLoading(false);
                return {
                    success: true,
                    selectionRequired: true,
                    roles: res.data.roles
                };
            }

            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(res.data.user);
            setLoading(false);
            return { success: true };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Login failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Google Login
    const loginWithGoogle = async (credential, role = null) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.googleLogin(credential, role);
            const newToken = res.data.token;

            if (res.data.selectionRequired) {
                setLoading(false);
                return {
                    success: true,
                    selectionRequired: true,
                    roles: res.data.roles
                };
            }

            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(res.data.user);
            setLoading(false);
            return { success: true };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Google Login failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Logout User
    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    // Forgot Password
    const forgotPassword = async (email) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.forgotPassword(email);
            setLoading(false);
            return { success: true, data: res.data.data };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Email could not be sent';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Reset Password
    const resetPassword = async (email, otp, password) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.resetPassword({ email, otp, password });
            const newToken = res.data.token;
            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(res.data.user);
            setLoading(false);
            return { success: true };
        } catch (err) {
            if (!err.response) {
                showToast("System Core Offline: The backend server is currently unreachable. Please ensure it is started.", "error", 8000);
                setLoading(false);
                return { success: false, error: 'Server Connection Failed' };
            }
            const errorMsg = err.response?.data?.error || 'Reset password failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    // Update Profile
    const updateProfile = async (userData) => {
        setLoading(true);
        setError(null);
        try {
            const res = await authService.updateDetails(userData);
            setUser(res.data.data);
            setLoading(false);
            return { success: true };
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Profile update failed';
            setError(errorMsg);
            setLoading(false);
            return { success: false, error: errorMsg };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                error,
                register,
                verifyEmail,
                login,
                loginWithGoogle,
                logout,
                forgotPassword,
                resetPassword,
                updateProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};


