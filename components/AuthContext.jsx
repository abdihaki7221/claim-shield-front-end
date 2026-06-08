'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '@/lib/api-client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Check if we have a saved token
    if (api.isAuthenticated()) {
      api.getProfile()
        .then(u => { setUser(u); setLoading(false); })
        .catch(() => { api.clearAuth(); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, []);

  // Protect dashboard routes
  useEffect(() => {
    if (!loading && !user && (pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin'))) {
      router.push('/signin');
    }
  }, [loading, user, pathname, router]);

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (email, password, name) => {
    const data = await api.register(email, password, name);
    setUser(data.user);
    return data;
  }, []);

  const googleAuth = useCallback(async (idToken) => {
    const data = await api.googleAuth(idToken);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    api.clearAuth();
    setUser(null);
    router.push('/');
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const u = await api.getProfile();
      setUser(u);
    } catch {}
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleAuth, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
