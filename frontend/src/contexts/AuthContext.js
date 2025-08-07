import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            setUser(JSON.parse(userData));
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        try {
            const response = await api.post('/login', credentials);
            const token = typeof response.data === 'string' ? response.data : response.data.Token || response.data.token;

            if (token) {
                localStorage.setItem('token', token);

                // verif si admin
                try {
                    const adminResponse = await api.get('/isadmin');
                    const isAdmin = adminResponse.data.isAdmin;

                    const userData = {
                        id: credentials.id,
                        type: isAdmin ? 'admin' : 'user'
                    };

                    localStorage.setItem('user', JSON.stringify(userData));
                    setUser(userData);
                    return { success: true };
                } catch (adminErr) {
                    console.error('Error checking admin status:', adminErr);
                    try {
                        const payload = JSON.parse(atob(token.split('.')[1]));
                        const userData = {
                            id: credentials.id,
                            type: payload.type || 'user'
                        };

                        localStorage.setItem('user', JSON.stringify(userData));
                        setUser(userData);
                        return { success: true };
                    } catch (decodeErr) {
                        const userData = {
                            id: credentials.id,
                            type: 'user'
                        };

                        localStorage.setItem('user', JSON.stringify(userData));
                        setUser(userData);
                        return { success: true };
                    }
                }
            } else {
                console.error('No token:', response.data);
                return { success: false, error: 'token nonn recu' };
            }
        } catch (error) {
            console.error('Login error:', error);
            console.error('Error response:', error.response?.data);
            return {
                success: false,
                error: error.response?.data?.message || `Erreur de connexion: ${error.message}`
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAdmin = () => {
        return user && user.type === 'admin';
    };

    const isAuthenticated = () => {
        return !!user;
    };

    const value = {
        user,
        login,
        logout,
        isAdmin,
        isAuthenticated,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};