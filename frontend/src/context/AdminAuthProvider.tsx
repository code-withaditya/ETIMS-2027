'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AdminSession } from '@/types';
import { AdminRole } from '@/config/roles';
import { AuthService } from '@/services/auth.service';
import { api } from '@/services/apiClient';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';

interface AdminAuthContextType {
  session: AdminSession | null;
  role: AdminRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, role?: AdminRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshSession: () => void;
  canAccessRoute: (route: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

function isJwtLocallyExpired(token?: string | null): boolean {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const refreshSession = () => {
    if (typeof window !== 'undefined') {
      const s = AuthService.getSession() as (AdminSession & { token?: string }) | null;
      const token =
        sessionStorage.getItem('etims.admin_jwt_token') ||
        localStorage.getItem('etims.admin_jwt_token') ||
        s?.token ||
        null;
      if (!s || !token || isJwtLocallyExpired(token)) {
        if (s) {
          AuthService.logout('TOKEN_MISSING_OR_EXPIRED');
        }
        setSession(null);
        return;
      }
      setSession(s);
    }
  };

  useEffect(() => {
    setMounted(true);
    refreshSession();
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, role?: AdminRole) => {
    try {
      const backendRes = await api.post<{ success: boolean; token?: string; user?: any; message?: string }>(
        '/auth/staff-login',
        { email: email.trim(), password },
      );

      if (!backendRes?.success || !backendRes?.token || !backendRes?.user) {
        return { success: false, error: backendRes?.message || 'Invalid email or password.' };
      }

      const mappedRole: AdminRole =
        String(backendRes.user.role).toUpperCase() === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'CUSTOM_ADMIN';
      const backendSession: AdminSession & { token?: string } = {
        email: backendRes.user.email,
        role: mappedRole,
        name: backendRes.user.name || 'Staff Admin',
        allowedRoutes: Array.isArray(backendRes.user.allowedRoutes) ? backendRes.user.allowedRoutes : ['/admin'],
        loginTime: Date.now(),
        expiresAt: Date.now() + 8 * 60 * 60 * 1000,
        isLocked: false,
        token: backendRes.token,
      };

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('etims.admin_jwt_token', backendRes.token);
        StorageService.set(STORE_KEYS.ADMIN_SESSION, backendSession);
        localStorage.removeItem('etims.admin_jwt_token');
        localStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
      }
      setSession(backendSession);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Staff login failed.' };
    }
  };

  const logout = () => {
    AuthService.logout();
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
      sessionStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
      // Clear all participant sessions and tokens when admin signs out or signs in
      sessionStorage.removeItem('etims.jwt_token');
      localStorage.removeItem('etims.jwt_token');
      sessionStorage.removeItem(STORE_KEYS.DELEGATE_SESSION);
      localStorage.removeItem(STORE_KEYS.DELEGATE_SESSION);
      localStorage.removeItem('etims2027_current_volunteer');
      sessionStorage.removeItem('etims2027_current_volunteer');
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
    }
    setSession(null);
  };

  const canAccessRoute = (route: string): boolean => {
    if (!session) return false;
    if (session.role === 'SUPER_ADMIN') return true;

    const routes = Array.isArray(session.allowedRoutes) && session.allowedRoutes.length > 0
      ? session.allowedRoutes
      : (AuthService.getCustomAdmins().find(a => a.email.toLowerCase() === session.email.toLowerCase())?.allowedRoutes || []);

    if (!routes || routes.length === 0) return false;
    return routes.some(r => route === r || route.startsWith(`${r}/`));
  };

  return (
    <AdminAuthContext.Provider
      value={{
        session,
        role: session?.role || null,
        isAuthenticated: !!session,
        isLoading: !mounted || isLoading,
        login,
        logout,
        refreshSession,
        canAccessRoute
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
};
