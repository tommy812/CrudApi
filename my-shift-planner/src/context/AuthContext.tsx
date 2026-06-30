import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser, getMe, login as apiLogin, LoginCredentials } from '../services/authService';

interface AuthContextValue {
    user: AuthUser | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
    canManage: boolean;   // manager or superadmin
    isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Rehydrate from stored token on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setIsLoading(false);
            return;
        }
        getMe()
            .then(setUser)
            .catch(() => localStorage.removeItem('token'))
            .finally(() => setIsLoading(false));
    }, []);

    const login = async (credentials: LoginCredentials) => {
        const { token, user: authUser } = await apiLogin(credentials);
        localStorage.setItem('token', token);
        setUser(authUser);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                logout,
                canManage: user?.authRole === 'manager' || user?.authRole === 'superadmin',
                isSuperAdmin: user?.authRole === 'superadmin',
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextValue => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
