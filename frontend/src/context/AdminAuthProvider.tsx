'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AdminSession } from '@/types';
import { AdminRole, ROLES } from '@/config/roles';
import { AuthService } from '@/services/auth.service';

interface AdminAuthContextType {
  session: AdminSession | null;
  role: AdminRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, role?: AdminRole) => { success: boolean; error?: string };
  logout: () => void;
  refreshSession: () => void;
  canAccessRoute: (route: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const refreshSession = () => {
    if (typeof window !== 'undefined') {
      const s = AuthService.getSession();
      setSession(s);
    }
  };

  useEffect(() => {
    setMounted(true);
    refreshSession();
    setIsLoading(false);
  }, []);

  const login = (email: string, password: string, role?: AdminRole) => {
    const res = AuthService.login(email, password, role);
    if (res.success && res.session) {
      setSession(res.session);
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  const logout = () => {
    AuthService.logout();
    setSession(null);
  };

  const canAccessRoute = (route: string): boolean => {
    if (!session) return false;
    if (session.role === 'SUPER_ADMIN') return true;

    // For custom staff admins, check assigned routes storage
    const customAdmins = AuthService.getCustomAdmins();
    const currentAdmin = customAdmins.find(a => a.email.toLowerCase() === session.email.toLowerCase());
    if (!currentAdmin || !currentAdmin.allowedRoutes) return false;

    return currentAdmin.allowedRoutes.some(r => route === r || route.startsWith(`${r}/`));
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
