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
  // Session persistence (survives page refresh across sessionStorage + localStorage; isolated per role at login)
  saveSession(session: DelegateSession): DelegateSession {
    StorageService.set(STORE_KEYS.DELEGATE_SESSION, session);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORE_KEYS.DELEGATE_SESSION, JSON.stringify(session));
      } catch {
        // ignore storage quota errors
      }
      if (session.token) {
        sessionStorage.setItem('etims.jwt_token', session.token);
        try {
          localStorage.setItem('etims.jwt_token', session.token);
        } catch {
          // ignore
        }
      }
    }
    return session;
  },

  createSession(account: Pick<DelegateAccount, 'id' | 'email' | 'mobile'>, name?: string, token?: string): DelegateSession {
    const now = Date.now();
    const session: DelegateSession = {
      delegateId: account.id,
      email: account.email,
      mobile: account.mobile,
      name,
      token,
      loginTime: now,
      expiresAt: now + SESSION_DURATION_MS,
    };
    return this.saveSession(session);
  },

  getSession(): DelegateSession | null {
    let session = StorageService.get<DelegateSession | null>(STORE_KEYS.DELEGATE_SESSION, null);
    if (!session && typeof window !== 'undefined') {
      try {
        const rawLocal = localStorage.getItem(STORE_KEYS.DELEGATE_SESSION);
        if (rawLocal) {
          session = JSON.parse(rawLocal) as DelegateSession;
        }
      } catch {
        session = null;
      }
    }
    if (!session) {
      return null;
    }
    if (typeof window !== 'undefined' && !session.token) {
      session.token = sessionStorage.getItem('etims.jwt_token') || localStorage.getItem('etims.jwt_token') || undefined;
    }
    if (session.expiresAt && Date.now() > session.expiresAt) {
      this.clearSession();
      return null;
    }
    // Slide expiration forward on active retrieval (do not kill session based on initial loginTime)
    session.expiresAt = Date.now() + SESSION_DURATION_MS;
    this.saveSession(session);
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
