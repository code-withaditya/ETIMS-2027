'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DelegateAccount, DelegateProfile } from '@/types';
import { DelegateService, DelegateSession } from '@/services/delegate.service';
import { api } from '@/services/apiClient';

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

  const refreshProfile = useCallback(async () => {
    const currentSession = DelegateService.getSession();
    if (!currentSession || !currentSession.token) {
      setSession(null);
      setAccount(null);
      setProfile(null);
      return;
    }

    setSession(currentSession);

    try {
      const res = await api.get<{ success: boolean; user: ApiUser; profile: DelegateProfile | null }>('/auth/me');
      if (res.success && res.user) {
        const updatedSession = DelegateService.saveSession({
          ...currentSession,
          delegateId: res.user.id,
          email: res.user.email,
          mobile: res.user.mobile || currentSession.mobile,
          name: res.profile?.fullName || res.user.name || currentSession.name,
        });
        setSession(updatedSession);
        setAccount(mapUserToAccount(res.user, !!res.profile));
        setProfile(res.profile || null);
      }
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 404) {
        DelegateService.clearSession();
        setSession(null);
        setAccount(null);
        setProfile(null);
      }
    }
  }, []);

  useEffect(() => {
    refreshProfile().finally(() => setIsLoading(false));
  }, [refreshProfile]);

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
