import { createContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('campuscare_admin_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('campuscare_admin_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('campuscare_admin_token', token);
    } else {
      localStorage.removeItem('campuscare_admin_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('campuscare_admin_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('campuscare_admin_user');
    }
  }, [user]);

  const login = async (payload) => {
    const data = await authApi.login(payload);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
