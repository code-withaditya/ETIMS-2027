'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { DelegateAccount, DelegateProfile } from '@/types';
import { DelegateService, DelegateSession } from '@/services/delegate.service';
import { api } from '@/services/apiClient';

function isJwtLocallyExpired(token?: string | null): boolean {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload?.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

interface ApiUser {
  id: string;
  email: string;
  mobile: string;
  name?: string;
  hasProfile?: boolean;
  createdAt?: string;
}

interface DelegateAuthContextType {
  session: DelegateSession | null;
  account: DelegateAccount | null;
  profile: DelegateProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithToken: (token: string, user: ApiUser, initialProfile?: DelegateProfile | null) => void;
  login: (account: DelegateAccount, name?: string, token?: string) => void;
  logout: () => void;
  setProfileState: (profile: DelegateProfile | null) => void;
  refreshProfile: () => Promise<void>;
}

const DelegateAuthContext = createContext<DelegateAuthContextType | undefined>(undefined);

function mapUserToAccount(user: ApiUser, hasProfile?: boolean): DelegateAccount {
  return {
    id: user.id,
    email: user.email,
    mobile: user.mobile || '',
    password: '',
    createdAt: user.createdAt || new Date().toISOString(),
    isVerified: true,
    profileCompleted: Boolean(hasProfile ?? user.hasProfile),
  };
}

export const DelegateAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<DelegateSession | null>(null);
  const [account, setAccount] = useState<DelegateAccount | null>(null);
  const [profile, setProfile] = useState<DelegateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshInFlightRef = useRef<Promise<void> | null>(null);

  const refreshProfile = useCallback(async () => {
    if (refreshInFlightRef.current) {
      return refreshInFlightRef.current;
    }

    const currentSession = DelegateService.getSession();
    const fallbackToken =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('etims.jwt_token') || localStorage.getItem('etims.jwt_token')
        : null;
    const activeToken = currentSession?.token || fallbackToken;

    if (!activeToken || isJwtLocallyExpired(activeToken)) {
      DelegateService.clearSession();
      setSession(null);
      setAccount(null);
      setProfile(null);
      return;
    }

    if (currentSession) {
      setSession(currentSession);
    } else {
      // Reconstruct immediate session from valid JWT payload while /auth/me hydrates
      try {
        const parts = activeToken.split('.');
        const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
        if (payload?.userId) {
          const restored = DelegateService.createSession(
            { id: payload.userId, email: payload.email || '', mobile: '' },
            payload.name || '',
            activeToken
          );
          setSession(restored);
        }
      } catch {
        // wait for /auth/me
      }
    }

    const run = (async () => {
      try {
        const res = await api.get<{ success: boolean; user: ApiUser; profile: DelegateProfile | null }>('/auth/me');
        if (res.success && res.user) {
          const updatedSession = DelegateService.saveSession({
            ...(currentSession || {
              delegateId: res.user.id,
              email: res.user.email,
              mobile: res.user.mobile || '',
              loginTime: Date.now(),
              expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
            }),
            delegateId: res.user.id,
            email: res.user.email,
            mobile: res.user.mobile || currentSession?.mobile || '',
            name: res.profile?.fullName || res.user.name || currentSession?.name,
            token: activeToken,
          });
          setSession(updatedSession);
          setAccount(mapUserToAccount(res.user, !!res.profile));
          setProfile(res.profile || null);
        }
      } catch (err: any) {
        if (err?.status === 401) {
          DelegateService.clearSession();
          setSession(null);
          setAccount(null);
          setProfile(null);
        }
      } finally {
        refreshInFlightRef.current = null;
      }
    })();

    refreshInFlightRef.current = run;
    return run;
  }, []);

  useEffect(() => {
    refreshProfile().finally(() => setIsLoading(false));
  }, [refreshProfile]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'etims_auth_signout' || (e.key === 'etims.jwt_token' && !e.newValue)) {
        const stillHasToken = localStorage.getItem('etims.jwt_token') || sessionStorage.getItem('etims.jwt_token');
        if (!stillHasToken) {
          DelegateService.clearSession();
          setSession(null);
          setAccount(null);
          setProfile(null);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loginWithToken = (token: string, user: ApiUser, initialProfile?: DelegateProfile | null) => {
    const displayName = initialProfile?.fullName || user.name;
    const newSession = DelegateService.createSession(
      { id: user.id, email: user.email, mobile: user.mobile || '' },
      displayName,
      token
    );
    setSession(newSession);
    setAccount(mapUserToAccount(user, !!initialProfile || user.hasProfile));
    setProfile(initialProfile || null);
  };

  const login = (acc: DelegateAccount, name?: string, token?: string) => {
    const newSession = DelegateService.createSession(acc, name, token);
    setSession(newSession);
    setAccount(acc);
  };

  const logout = () => {
    DelegateService.clearSession();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('etims2027_current_volunteer');
      // Clear admin session so only one account is active
      localStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem('etims_admin_session');
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
    }
    setSession(null);
    setAccount(null);
    setProfile(null);
  };

  const setProfileState = (nextProfile: DelegateProfile | null) => {
    setProfile(nextProfile);
    if (nextProfile && session) {
      const updated = DelegateService.saveSession({ ...session, name: nextProfile.fullName });
      setSession(updated);
      setAccount((prev) => (prev ? { ...prev, profileCompleted: true } : prev));
    }
  };

  return (
    <DelegateAuthContext.Provider
      value={{
        session,
        account,
        profile,
        isAuthenticated: !!session?.token,
        isLoading,
        loginWithToken,
        login,
        logout,
        setProfileState,
        refreshProfile,
      }}
    >
      {children}
    </DelegateAuthContext.Provider>
  );
};

export const useDelegateAuth = () => {
  const context = useContext(DelegateAuthContext);
  if (!context) {
    throw new Error('useDelegateAuth must be used within DelegateAuthProvider');
  }
  return context;
};
