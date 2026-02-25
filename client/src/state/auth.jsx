import React, { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'complaint_token';
const USER_KEY = 'complaint_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  const value = useMemo(() => {
    async function login(email, password) {
      setLoading(true);
      try {
        const data = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return data.user;
      } finally {
        setLoading(false);
      }
    }

    async function signup(name, email, password) {
      setLoading(true);
      try {
        const data = await apiRequest('/api/auth/signup', { method: 'POST', body: { name, email, password } });
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return data.user;
      } finally {
        setLoading(false);
      }
    }

    async function loginWithGoogleCredential(credential) {
      setLoading(true);
      try {
        const data = await apiRequest('/api/auth/google', {
          method: 'POST',
          body: { credential },
        });
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return data.user;
      } finally {
        setLoading(false);
      }
    }

    function logout() {
      setToken('');
      setUser(null);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }

    return { token, user, loading, login, signup, loginWithGoogleCredential, logout };
  }, [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

