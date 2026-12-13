import { AdminRole, ROLES, CustomAdminAccount } from "@/config/roles";
import { AdminSession, AuditLogEntry } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";
import { generateAuditId } from "@/utils/id";

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes (UI-side guard; source of truth is PostgreSQL)

export interface FailedAttemptState {
  count: number;
  lockedUntil: number | null;
}

export const AuthService = {
  // Lockout state (UI-side guard; enforced server-side in PostgreSQL)
  getFailedAttempts(): FailedAttemptState {
    return StorageService.get<FailedAttemptState>(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, {
      count: 0,
      lockedUntil: null,
    });
  },

  isAccountLocked(): { isLocked: boolean; remainingSeconds: number } {
    const state = this.getFailedAttempts();
    if (state.lockedUntil && Date.now() < state.lockedUntil) {
      const remainingSeconds = Math.ceil((state.lockedUntil - Date.now()) / 1000);
      return { isLocked: true, remainingSeconds };
    }
    if (state.lockedUntil && Date.now() >= state.lockedUntil) {
      this.resetFailedAttempts();
    }
    return { isLocked: false, remainingSeconds: 0 };
  },

  recordFailedAttempt(): { isNowLocked: boolean; remainingAttempts: number; remainingSeconds: number } {
    const state = this.getFailedAttempts();
    state.count += 1;
    if (state.count >= LOCKOUT_THRESHOLD) {
      state.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
      StorageService.set(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, state);
      this.logAudit('SUPER_ADMIN', 'SYSTEM', 'ADMIN_LOCKOUT_TRIGGERED', '5 failed attempts. Locked for 5 minutes.');
      return { isNowLocked: true, remainingAttempts: 0, remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000) };
    }
    StorageService.set(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, state);
    return {
      isNowLocked: false,
      remainingAttempts: LOCKOUT_THRESHOLD - state.count,
      remainingSeconds: 0,
    };
  },

  resetFailedAttempts(): void {
    StorageService.set<FailedAttemptState>(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, { count: 0, lockedUntil: null });
  },

  // Custom admin accounts (stored locally; roles resolved by backend)
  getCustomAdmins(): CustomAdminAccount[] {
    return StorageService.get<CustomAdminAccount[]>(STORE_KEYS.CUSTOM_ADMINS, []);
  },

  saveCustomAdmins(list: CustomAdminAccount[]): void {
    StorageService.set(STORE_KEYS.CUSTOM_ADMINS, list);
  },

  createCustomAdmin(account: CustomAdminAccount): void {
    const list = this.getCustomAdmins();
    const cleanEmail = account.email.trim().toLowerCase();
    const filtered = list.filter((a) => a.email.toLowerCase() !== cleanEmail);
    filtered.push({ ...account, email: cleanEmail });
    this.saveCustomAdmins(filtered);
  },

  removeCustomAdmin(email: string): void {
    const list = this.getCustomAdmins();
    const cleanEmail = email.trim().toLowerCase();
    const filtered = list.filter((a) => a.email.toLowerCase() !== cleanEmail);
    this.saveCustomAdmins(filtered);
  },

  // Session helpers
  getSession(): AdminSession | null {
    const session = StorageService.get<AdminSession | null>(STORE_KEYS.ADMIN_SESSION, null);
    if (!session) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
        localStorage.removeItem('etims.admin_jwt_token');
      }
      return null;
    }
    const ADMIN_INACTIVITY_MS = 15 * 60 * 1000; // 15 minutes inactivity limit
    if (Date.now() > session.expiresAt || (session.loginTime && Date.now() - session.loginTime > ADMIN_INACTIVITY_MS)) {
      this.logout('INACTIVITY_TIMEOUT');
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
        localStorage.removeItem('etims.admin_jwt_token');
      }
      return null;
    }
    // Refresh activity timestamp on session retrieval
    session.expiresAt = Date.now() + ADMIN_INACTIVITY_MS;
    StorageService.set(STORE_KEYS.ADMIN_SESSION, session);
    return session;
  },

  lockScreen(): void {
    const session = this.getSession();
    if (session) {
      session.isLocked = true;
      StorageService.set(STORE_KEYS.ADMIN_SESSION, session);
      this.logAudit(session.role, session.name, 'SCREEN_LOCKED', 'Admin console locked manually or by idle timer.');
    }
  },

  logout(reason: string = 'USER_INITIATED'): void {
    const session = StorageService.get<AdminSession | null>(STORE_KEYS.ADMIN_SESSION, null);
    if (session) {
      this.logAudit(session.role, session.name, 'LOGOUT', `Logged out (${reason})`);
    }
    StorageService.remove(STORE_KEYS.ADMIN_SESSION);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem('etims.admin_jwt_token');
      sessionStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
      localStorage.removeItem(STORE_KEYS.ADMIN_SESSION);
    }
  },

  // Audit logs
  getAuditLogs(): AuditLogEntry[] {
    return StorageService.get<AuditLogEntry[]>(STORE_KEYS.AUDIT_LOGS, []);
  },

  logAudit(role: AdminRole, actor: string, action: string, details: string, targetId?: string): void {
    const logs = this.getAuditLogs();
    const entry: AuditLogEntry = {
      id: generateAuditId(),
      timestamp: new Date().toISOString(),
      role,
      actor,
      action,
      details,
      targetId,
    };
    logs.unshift(entry);
    if (logs.length > 500) logs.pop();
    StorageService.set(STORE_KEYS.AUDIT_LOGS, logs);
  },
};
