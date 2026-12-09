'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAdminAuth } from './AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { api } from '@/services/apiClient';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';

interface AdminLockContextType {
  isLocked: boolean;
  showWarning: boolean;
  secondsUntilLock: number;
  lockNow: () => void;
  unlock: (password: string) => Promise<boolean>;
}

const IDLE_LIMIT_MS = 10 * 60 * 1000; // 10 minutes
const WARNING_BEFORE_MS = 60 * 1000;  // 1 minute warning

const AdminLockContext = createContext<AdminLockContextType | undefined>(undefined);

export const AdminLockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, refreshSession } = useAdminAuth();
  const [isLocked, setIsLocked] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [secondsUntilLock, setSecondsUntilLock] = useState(60);

  const lastActivityRef = useRef<number>(Date.now());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const lockNow = useCallback(() => {
    if (!session) return;
    AuthService.lockScreen();
    setIsLocked(true);
    setShowWarning(false);
    refreshSession();
  }, [session, refreshSession]);

  const unlock = useCallback(async (password: string): Promise<boolean> => {
    if (!session) return false;
    try {
      const backendRes = await api.post<{ success: boolean; token?: string; user?: any }>('/auth/staff-login', {
        email: session.email,
        password,
      });
      if (!backendRes?.success || !backendRes?.token || !backendRes?.user) {
        return false;
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('etims.admin_jwt_token', backendRes.token);
        const enriched: any = {
          ...session,
          token: backendRes.token,
          email: backendRes.user.email,
          name: backendRes.user.name || session.name,
          role: String(backendRes.user.role).toUpperCase() === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'CUSTOM_ADMIN',
          isLocked: false,
          loginTime: Date.now(),
          expiresAt: Date.now() + 8 * 60 * 60 * 1000,
        };
        StorageService.set(STORE_KEYS.ADMIN_SESSION, enriched);
      }
      setIsLocked(false);
      setShowWarning(false);
      lastActivityRef.current = Date.now();
      refreshSession();
      return true;
    } catch {
      return false;
    }
  }, [session, refreshSession]);

  // Sync initial lock state from session
  useEffect(() => {
    if (session) {
      setIsLocked(!!session.isLocked);
    } else {
      setIsLocked(false);
      setShowWarning(false);
    }
  }, [session]);

  // Keyboard shortcut Alt+L
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (session && e.altKey && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        lockNow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [session, lockNow]);

  // Activity listeners to reset idle timer
  useEffect(() => {
    if (!session || isLocked) return;

    const recordActivity = () => {
      lastActivityRef.current = Date.now();
      if (showWarning) {
        setShowWarning(false);
      }
    };

    window.addEventListener('mousemove', recordActivity);
    window.addEventListener('keydown', recordActivity);
    window.addEventListener('scroll', recordActivity);
    window.addEventListener('click', recordActivity);

    // Periodic check every second
    timerRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastActivityRef.current;
      const remainingMs = IDLE_LIMIT_MS - elapsed;

      if (remainingMs <= 0) {
        lockNow();
      } else if (remainingMs <= WARNING_BEFORE_MS) {
        setShowWarning(true);
        setSecondsUntilLock(Math.ceil(remainingMs / 1000));
      } else {
        setShowWarning(false);
      }
    }, 1000);

    return () => {
      window.removeEventListener('mousemove', recordActivity);
      window.removeEventListener('keydown', recordActivity);
      window.removeEventListener('scroll', recordActivity);
      window.removeEventListener('click', recordActivity);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [session, isLocked, showWarning, lockNow]);

  return (
    <AdminLockContext.Provider
      value={{
        isLocked,
        showWarning,
        secondsUntilLock,
        lockNow,
        unlock
      }}
    >
      {children}
    </AdminLockContext.Provider>
  );
};

export const useAdminLock = () => {
  const context = useContext(AdminLockContext);
  if (!context) {
    throw new Error('useAdminLock must be used within AdminLockProvider');
  }
  return context;
};
