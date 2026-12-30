'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSession, loginAccount, logoutAccount, registerAccount } from '@/services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSession()
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    async register(payload) {
      const response = await registerAccount(payload);
      return response.data.user;
    },
    async login(payload) {
      const response = await loginAccount(payload);
      setUser(response.data.user);
      return response.data.user;
    },
    async logout() {
      await logoutAccount();
      setUser(null);
    }
  }), [user, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
