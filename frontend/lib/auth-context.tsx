'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, UserResponse, TokenResponse } from './auth';

interface AuthContextType {
  user: UserResponse | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<TokenResponse>;
  register: (username: string, email: string, password: string) => Promise<UserResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync state with localStorage on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('mindtrace_token');
      const storedUser = localStorage.getItem('mindtrace_user');
      
      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        } catch {
          // Clean up corrupted storage
          localStorage.removeItem('mindtrace_token');
          localStorage.removeItem('mindtrace_user');
        }
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<TokenResponse> => {
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      
      localStorage.setItem('mindtrace_token', data.access_token);
      localStorage.setItem('mindtrace_user', JSON.stringify(data.user));
      
      setToken(data.access_token);
      setUser(data.user);
      
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string): Promise<UserResponse> => {
    setLoading(true);
    try {
      const registeredUser = await registerUser(username, email, password);
      
      // Auto-authenticate user immediately upon successful registration
      await login(email, password);
      
      return registeredUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('mindtrace_token');
    localStorage.removeItem('mindtrace_user');
    localStorage.removeItem('mindtrace_chat_session');
    
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
