'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DelegateAccount, DelegateProfile } from '@/types';
import { DelegateService, DelegateSession } from '@/services/delegate.service';

interface DelegateAuthContextType {
  session: DelegateSession | null;
  account: DelegateAccount | null;
  profile: DelegateProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (account: DelegateAccount, name?: string) => void;
  logout: () => void;
  refreshProfile: () => void;
}

const DelegateAuthContext = createContext<DelegateAuthContextType | undefined>(undefined);

export const DelegateAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<DelegateSession | null>(null);
  const [account, setAccount] = useState<DelegateAccount | null>(null);
  const [profile, setProfile] = useState<DelegateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = () => {
    const currentSession = DelegateService.getSession();
    setSession(currentSession);
    if (currentSession) {
      const acc = DelegateService.getAccountById(currentSession.delegateId);
      const prof = DelegateService.getProfileByDelegateId(currentSession.delegateId);
      setAccount(acc || null);
      setProfile(prof || null);
    } else {
      setAccount(null);
      setProfile(null);
    }
  };

  useEffect(() => {
    refreshProfile();
    setIsLoading(false);
  }, []);

  const login = (acc: DelegateAccount, name?: string) => {
    const newSession = DelegateService.createSession(acc, name);
    setSession(newSession);
    setAccount(acc);
    const prof = DelegateService.getProfileByDelegateId(acc.id);
    setProfile(prof || null);
  };

  const logout = () => {
    DelegateService.clearSession();
    setSession(null);
    setAccount(null);
    setProfile(null);
  };

  return (
    <DelegateAuthContext.Provider
      value={{
        session,
        account,
        profile,
        isAuthenticated: !!session,
        isLoading,
        login,
        logout,
        refreshProfile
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
