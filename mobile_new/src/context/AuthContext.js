import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../api/config';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Backend API URL - Uses central config (machine's IP address)
    // Current: 10.27.159.72

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const loadStoredAuth = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('authToken');
            const storedUser = await AsyncStorage.getItem('userInfo');

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error('Error loading auth data:', error);
            // specific error for Android CursorWindow row too big
            if (error.message && error.message.includes('Row too big')) {
                await AsyncStorage.removeItem('authToken');
                await AsyncStorage.removeItem('userInfo');
            }
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Login failed');
            }

            const { access_token, user: userData } = data;

            // Prepare user object for storage (exclude large data)
            const userForStorage = { ...userData };
            // Remove avatar_data if it's too large (likely base64 image)
            if (userForStorage.avatar_data && userForStorage.avatar_data.length > 1024) {
                delete userForStorage.avatar_data;
            }

            await AsyncStorage.setItem('authToken', access_token);
            await AsyncStorage.setItem('userInfo', JSON.stringify(userForStorage));

            setToken(access_token);
            setUser(userData); // Keep full data in memory

            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: error.message || 'Login failed',
            };
        }
    };

    const register = async (name, email, password) => {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Registration failed');
            }

            const { access_token, user: userData } = data;

            // Prepare user object for storage (exclude large data)
            const userForStorage = { ...userData };
            // Remove avatar_data if it's too large
            if (userForStorage.avatar_data && userForStorage.avatar_data.length > 1024) {
                delete userForStorage.avatar_data;
            }

            await AsyncStorage.setItem('authToken', access_token);
            await AsyncStorage.setItem('userInfo', JSON.stringify(userForStorage));

            setToken(access_token);
            setUser(userData); // Keep full data in memory

            return { success: true };
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: error.message || 'Registration failed',
            };
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('authToken');
            await AsyncStorage.removeItem('userInfo');
            setToken(null);
            setUser(null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
