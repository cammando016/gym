import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContextType, User } from '@/types/user';
import { fetchCurrentUser } from '@/utils/account';
import { clearToken, getToken, setToken } from '@/utils/token';

const USER_CACHE_KEY = 'user';
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children } : {children: React.ReactNode}) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const isLoggedIn = user !== null;

    useEffect(() => {
        const loadUser = async() => {
            try {
                const token = await getToken();
                if (!token) return;

                //Check if user already exists in local storage
                const cachedUser = await AsyncStorage.getItem(USER_CACHE_KEY);
                if (cachedUser) setUser(JSON.parse(cachedUser));

                const freshUser = await fetchCurrentUser();
                setUser(freshUser);
                await AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(freshUser));
            } catch (error) {
                console.error('Authentication error:', error);
                await clearSession();
            } finally {
                setIsLoading(false);
            }
        };
        loadUser();
    }, []);

    const clearSession = async () => {
        await clearToken();
        await AsyncStorage.removeItem(USER_CACHE_KEY);
        setUser(null);
    }

    const login = async (token: string, userData: User) => {
        await setToken(token);
        await AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
        setUser(userData);
    }

    const logout = clearSession;

    const refreshUser = async () => {
        const refreshedUser = await fetchCurrentUser();
        await AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(refreshedUser));
        setUser(refreshedUser);
    }

    return (
        <AuthContext.Provider value={{ user, isLoggedIn, isLoading, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used inside AuthProvider');
    return context;
}

export const useRequiredUser = () : User => {
    const { user } = useAuth();
    if (!user) throw new Error("useRequiredUser called outside a protected route");
    return user;
}