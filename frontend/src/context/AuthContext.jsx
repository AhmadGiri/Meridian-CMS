import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../services/api';
import { can as canDo } from '../utils/permissions';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(getToken()));

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user: me } = await api.get('/auth/me');
      setUser(me);
    } catch {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    if (!getToken()) return;
    refreshUser().finally(() => setInitializing(false));
  }, [refreshUser]);

  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const { token, user: me } = await api.post('/auth/login', { email, password });
    setToken(token);
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      logout,
      refreshUser,
      can: (action) => canDo(user?.role, action),
    }),
    [user, initializing, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
