import React, { createContext, useContext, useState } from 'react';
import { User, getUserByName, registerUser as registerUserDb } from '../database/operations';

interface AuthContextType {
    user: User | null;
    login: (name: string) => Promise<boolean>;
    register: (name: string, email?: string) => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Mock delay to show loading state
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const login = async (name: string) => {
        setIsLoading(true);
        await delay(500); // UI feel
        try {
            const foundUser = getUserByName(name);
            if (foundUser) {
                setUser(foundUser);
                return true;
            }
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name: string, email?: string) => {
        setIsLoading(true);
        await delay(500);
        try {
            const newUser = registerUserDb(name, email);
            if (newUser) {
                setUser(newUser);
                return true;
            }
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
