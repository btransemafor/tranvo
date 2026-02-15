import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount, check if we have a stored token and validate it
    useEffect(() => {
        const initAuth = async () => {
            const token = api.getAccessToken();
            if (token) {
                try {
                    const result = await api.getMe();
                    if (result.success) {
                        setUser(result.data.user);
                    } else {
                        api.clearTokens();
                    }
                } catch (error) {
                    // Token invalid or expired, try refresh
                    try {
                        const newToken = await api.refreshToken();
                        if (newToken) {
                            const retryResult = await api.getMe();
                            if (retryResult.success) {
                                setUser(retryResult.data.user);
                            } else {
                                api.clearTokens();
                            }
                        } else {
                            api.clearTokens();
                        }
                    } catch {
                        api.clearTokens();
                    }
                }
            }
            setLoading(false);
        };

        initAuth();

        // Listen for forced logout events (e.g., from api client on 401)
        const handleLogout = () => {
            setUser(null);
            api.clearTokens();
        };
        window.addEventListener('auth:logout', handleLogout);
        return () => window.removeEventListener('auth:logout', handleLogout);
    }, []);

    const login = useCallback(async (username, password) => {
        try {
            const result = await api.login(username, password);
            if (result.success) {
                setUser(result.data.user);
                return { success: true, user: result.data.user };
            }
            return { success: false, message: result.message || 'Login failed' };
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Login failed',
                errors: error.errors || null
            };
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.logout();
        } catch (e) {
            console.warn('Logout API call failed:', e);
        }
        setUser(null);
    }, []);

    const changePassword = useCallback(async (currentPassword, newPassword, confirmPassword) => {
        try {
            const result = await api.changePassword(currentPassword, newPassword, confirmPassword);
            if (result.success) {
                // Password changed, will need to re-login
                setTimeout(async () => {
                    await logout();
                }, 2000);
                return { success: true, message: result.message };
            }
            return { success: false, message: result.message || 'Password change failed' };
        } catch (error) {
            return {
                success: false,
                message: error.message || 'Password change failed',
                errors: error.errors || null
            };
        }
    }, [logout]);

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        isCreator: !!user, // Login = you are the Creator/Architect
        login,
        logout,
        changePassword,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

export default AuthContext;
