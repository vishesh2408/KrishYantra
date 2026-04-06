import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import { useToast } from '../../../context/ToastContext';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { showToast } = useToast();

    // Check if user is logged in
    useEffect(() => {
        const checkUserLoggedIn = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const res = await authService.getCurrentUser();
                    setUser(res.data.data);
                } catch (err) {
                    console.error("Auth check failed:", err);
                    
                    // Modern Error Handling for Connection Failure
                    if (err.message === 'Network Error' || !err.response) {
                        showToast("System Core Offline: The backend server is unreachable. Please ensure it is started.", "error", 10000);
                        // Don't clear session on network error, server might be transiently down
                        setLoading(false);
                        return;
                    }

                    if (err.response.status === 401) {
                        localStorage.removeItem('token');
                        setUser(null);
                    }
                }
            }
            setLoading(false);
        };

        checkUserLoggedIn();
    }, []);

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
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
