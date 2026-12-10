import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stayease_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('stayease_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('stayease_token');
    if (token) {
      api
        .getMe()
        .then((profile) => {
          setUser(profile);
          localStorage.setItem('stayease_user', JSON.stringify(profile));
        })
        .catch(() => {
          localStorage.removeItem('stayease_token');
          localStorage.removeItem('stayease_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('stayease_token', data.access_token);
    localStorage.setItem('stayease_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    localStorage.setItem('stayease_token', data.access_token);
    localStorage.setItem('stayease_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const adminLogin = async (email, password) => {
    const data = await api.adminLogin({ email, password });
    localStorage.setItem('stayease_admin_token', data.access_token);
    localStorage.setItem('stayease_admin', JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = () => {
    localStorage.removeItem('stayease_token');
    localStorage.removeItem('stayease_user');
    setUser(null);
  };

  const adminLogout = () => {
    localStorage.removeItem('stayease_admin_token');
    localStorage.removeItem('stayease_admin');
    setAdmin(null);
  };

  const updateProfile = async (payload) => {
    const updated = await api.updateMe(payload);
    setUser(updated);
    localStorage.setItem('stayease_user', JSON.stringify(updated));
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        login,
        register,
        adminLogin,
        logout,
        adminLogout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
