import { DelegateAccount, DelegateProfile, DelegateType } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";

export interface DelegateSession {
  delegateId: string;
  email: string;
  mobile: string;
  name?: string;
  loginTime: number;
  expiresAt: number; // 8-hour expiry
}

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export const DelegateService = {
  // Accounts
  getAllAccounts(): DelegateAccount[] {
    return StorageService.get<DelegateAccount[]>(STORE_KEYS.DELEGATES, []);
  },

  getAccountsCount(): number {
    return this.getAllAccounts().length;
  },

  getAccountById(id: string): DelegateAccount | undefined {
    return this.getAllAccounts().find(a => a.id === id);
  },

  getAccountByIdentifier(identifier: string): DelegateAccount | undefined {
    const clean = identifier.trim().toLowerCase();
    return this.getAllAccounts().find(a => a.email.toLowerCase() === clean || a.mobile === clean);
  },

  createAccount(email: string, mobile: string, password: string): DelegateAccount {
    const accounts = this.getAllAccounts();
    const id = `DEL-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`;
    const newAccount: DelegateAccount = {
      id,
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
      password, // In Release 1 demo, stored in browser local store
      createdAt: new Date().toISOString(),
      isVerified: true,
      profileCompleted: false
    };

    accounts.push(newAccount);
    StorageService.set(STORE_KEYS.DELEGATES, accounts);
    return newAccount;
  },

  updatePassword(identifier: string, newPassword: string): boolean {
    const accounts = this.getAllAccounts();
    const clean = identifier.trim().toLowerCase();
    const index = accounts.findIndex(a => a.email.toLowerCase() === clean || a.mobile === clean);
    if (index === -1) return false;

    accounts[index].password = newPassword;
    StorageService.set(STORE_KEYS.DELEGATES, accounts);
    return true;
  },

  // Sessions
  createSession(account: DelegateAccount, name?: string): DelegateSession {
    const session: DelegateSession = {
      delegateId: account.id,
      email: account.email,
      mobile: account.mobile,
      name,
      loginTime: Date.now(),
      expiresAt: Date.now() + SESSION_DURATION_MS
    };
    StorageService.set(STORE_KEYS.DELEGATE_SESSION, session);
    return session;
  },

  getSession(): DelegateSession | null {
    const session = StorageService.get<DelegateSession | null>(STORE_KEYS.DELEGATE_SESSION, null);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      this.clearSession();
      return null;
    }
    return session;
  },

  clearSession(): void {
    StorageService.remove(STORE_KEYS.DELEGATE_SESSION);
  },

  // Profiles
  getAllProfiles(): DelegateProfile[] {
    return StorageService.get<DelegateProfile[]>(STORE_KEYS.DELEGATE_REGISTRATIONS, []);
  },

  getProfileByDelegateId(delegateId: string): DelegateProfile | undefined {
    return this.getAllProfiles().find(p => p.delegateId === delegateId);
  },

  saveProfile(profile: DelegateProfile): void {
    const profiles = this.getAllProfiles();
    const index = profiles.findIndex(p => p.delegateId === profile.delegateId);
    if (index >= 0) {
      profiles[index] = { ...profile, updatedAt: new Date().toISOString() };
    } else {
      profiles.push(profile);
    }
    StorageService.set(STORE_KEYS.DELEGATE_REGISTRATIONS, profiles);

    // Update account profileCompleted flag
    const accounts = this.getAllAccounts();
    const accIdx = accounts.findIndex(a => a.id === profile.delegateId);
    if (accIdx >= 0) {
      accounts[accIdx].profileCompleted = true;
      StorageService.set(STORE_KEYS.DELEGATES, accounts);
    }

    // Also update session name if available
    const session = this.getSession();
    if (session && session.delegateId === profile.delegateId) {
      session.name = profile.fullName;
      StorageService.set(STORE_KEYS.DELEGATE_SESSION, session);
    }
  }
};
