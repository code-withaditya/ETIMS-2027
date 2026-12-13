import { DelegateAccount, DelegateProfile } from '@/types';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from './storage.service';
import { api } from './apiClient';

export interface DelegateSession {
  delegateId: string;
  email: string;
  mobile: string;
  name?: string;
  token?: string;
  loginTime: number;
  expiresAt: number;
}

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (matches JWT_EXPIRES_IN)

export const DelegateService = {
  // Session token persistence only (no passwords or user registries stored in localStorage)
  saveSession(session: DelegateSession): DelegateSession {
    StorageService.set(STORE_KEYS.DELEGATE_SESSION, session);
    if (typeof window !== 'undefined' && session.token) {
      sessionStorage.setItem('etims.jwt_token', session.token);
      localStorage.removeItem('etims.jwt_token');
      localStorage.removeItem(STORE_KEYS.DELEGATE_SESSION);
    }
    return session;
  },

  createSession(account: Pick<DelegateAccount, 'id' | 'email' | 'mobile'>, name?: string, token?: string): DelegateSession {
    const session: DelegateSession = {
      delegateId: account.id,
      email: account.email,
      mobile: account.mobile,
      name,
      token,
      loginTime: Date.now(),
      expiresAt: Date.now() + 30 * 60 * 1000, // 30 min inactivity timeout
    };
    return this.saveSession(session);
  },

  getSession(): DelegateSession | null {
    const session = StorageService.get<DelegateSession | null>(STORE_KEYS.DELEGATE_SESSION, null);
    if (!session) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORE_KEYS.DELEGATE_SESSION);
        localStorage.removeItem('etims.jwt_token');
      }
      return null;
    }
    const INACTIVITY_LIMIT_MS = 30 * 60 * 1000; // 30 minutes
    if (Date.now() > session.expiresAt || (session.loginTime && Date.now() - session.loginTime > INACTIVITY_LIMIT_MS)) {
      this.clearSession();
      return null;
    }
    // Refresh activity timestamp on session retrieval
    session.expiresAt = Date.now() + INACTIVITY_LIMIT_MS;
    StorageService.set(STORE_KEYS.DELEGATE_SESSION, session);
    return session;
  },

  clearSession(): void {
    StorageService.remove(STORE_KEYS.DELEGATE_SESSION);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('etims.jwt_token');
      localStorage.removeItem('etims.jwt_token');
      localStorage.removeItem(STORE_KEYS.DELEGATE_SESSION);
    }
  },

  // Remote PostgreSQL Profile API
  async fetchMyProfile(): Promise<DelegateProfile | null> {
    const res = await api.get<{ success: boolean; profile: DelegateProfile | null }>('/delegates/profile');
    return res.profile || null;
  },

  async saveProfileRemote(profile: DelegateProfile): Promise<DelegateProfile> {
    const res = await api.post<{ success: boolean; profile: DelegateProfile }>('/delegates/profile', profile);
    const session = this.getSession();
    if (session && profile.fullName) {
      this.saveSession({ ...session, name: profile.fullName });
    }
    return res.profile || profile;
  },

  // Compatibility helpers (non-auth admin/legacy reads until Stage C)
  getAllAccounts(): DelegateAccount[] {
    return StorageService.get<DelegateAccount[]>(STORE_KEYS.DELEGATES, []);
  },

  getAccountsCount(): number {
    return this.getAllAccounts().length;
  },

  getAccountById(id: string): DelegateAccount | undefined {
    return this.getAllAccounts().find((a) => a.id === id);
  },

  getAllProfiles(): DelegateProfile[] {
    return StorageService.get<DelegateProfile[]>(STORE_KEYS.DELEGATE_REGISTRATIONS, []);
  },

  getProfileByDelegateId(delegateId: string): DelegateProfile | undefined {
    return this.getAllProfiles().find((p) => p.delegateId === delegateId);
  },

  saveProfile(profile: DelegateProfile): void {
    const profiles = this.getAllProfiles();
    const index = profiles.findIndex((p) => p.delegateId === profile.delegateId);
    if (index >= 0) {
      profiles[index] = { ...profile, updatedAt: new Date().toISOString() };
    } else {
      profiles.push(profile);
    }
    StorageService.set(STORE_KEYS.DELEGATE_REGISTRATIONS, profiles);
  },
};
