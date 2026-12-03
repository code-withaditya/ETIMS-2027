import { AdminRole, DEFAULT_SUPER_ADMIN, DEMO_ADMIN_PASSWORD, ROLES, CustomAdminAccount } from "@/config/roles";
import { AdminSession, AuditLogEntry } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";
import { generateAuditId } from "@/utils/id";

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface FailedAttemptState {
  count: number;
  lockedUntil: number | null;
}

export const AuthService = {
  // Lockout logic
  getFailedAttempts(): FailedAttemptState {
    return StorageService.get<FailedAttemptState>(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, {
      count: 0,
      lockedUntil: null
    });
  },

  isAccountLocked(): { isLocked: boolean; remainingSeconds: number } {
    const state = this.getFailedAttempts();
    if (state.lockedUntil && Date.now() < state.lockedUntil) {
      const remainingSeconds = Math.ceil((state.lockedUntil - Date.now()) / 1000);
      return { isLocked: true, remainingSeconds };
    }
    // If lockout period expired, reset count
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
      this.logAudit('SUPER_ADMIN', 'SYSTEM', 'ADMIN_LOCKOUT_TRIGGERED', `5 failed attempts. Locked for 5 minutes.`);
      return { isNowLocked: true, remainingAttempts: 0, remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000) };
    }

    StorageService.set(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, state);
    return {
      isNowLocked: false,
      remainingAttempts: LOCKOUT_THRESHOLD - state.count,
      remainingSeconds: 0
    };
  },

  resetFailedAttempts(): void {
    StorageService.set<FailedAttemptState>(STORE_KEYS.ADMIN_FAILED_ATTEMPTS, {
      count: 0,
      lockedUntil: null
    });
  },

  // Custom Admins Management
  getCustomAdmins(): CustomAdminAccount[] {
    return StorageService.get<CustomAdminAccount[]>(STORE_KEYS.CUSTOM_ADMINS, []);
  },

  saveCustomAdmins(list: CustomAdminAccount[]): void {
    StorageService.set(STORE_KEYS.CUSTOM_ADMINS, list);
  },

  createCustomAdmin(account: CustomAdminAccount): void {
    const list = this.getCustomAdmins();
    const cleanEmail = account.email.trim().toLowerCase();
    const filtered = list.filter(a => a.email.toLowerCase() !== cleanEmail);
    filtered.push({ ...account, email: cleanEmail });
    this.saveCustomAdmins(filtered);
  },

  removeCustomAdmin(email: string): void {
    const list = this.getCustomAdmins();
    const cleanEmail = email.trim().toLowerCase();
    const filtered = list.filter(a => a.email.toLowerCase() !== cleanEmail);
    this.saveCustomAdmins(filtered);
  },

  // Authentication
  login(email: string, password: string, roleOverride?: AdminRole): {
    success: boolean;
    session?: AdminSession;
    error?: string;
    lockedRemainingSeconds?: number;
  } {
    const lockout = this.isAccountLocked();
    if (lockout.isLocked) {
      return {
        success: false,
        error: `Security lockout active due to multiple failed attempts. Try again in ${lockout.remainingSeconds}s.`,
        lockedRemainingSeconds: lockout.remainingSeconds
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    
    // Check Super Admin
    let matchedName = '';
    let matchedRole: AdminRole = 'SUPER_ADMIN';
    let isSuper = cleanEmail === DEFAULT_SUPER_ADMIN.email.toLowerCase();

    let foundCustom: CustomAdminAccount | undefined = undefined;
    if (isSuper) {
      matchedName = DEFAULT_SUPER_ADMIN.name;
    } else {
      const customList = this.getCustomAdmins();
      foundCustom = customList.find(a => a.email.toLowerCase() === cleanEmail);
      if (foundCustom) {
        matchedName = foundCustom.name;
        matchedRole = 'CUSTOM_ADMIN';
      }
    }

    const expectedPassword = foundCustom?.password ? foundCustom.password : DEMO_ADMIN_PASSWORD;
    const isPasswordValid = password && password.trim() === expectedPassword;

    // Accept password check
    if ((!isSuper && !foundCustom) || !isPasswordValid || (!password || password.trim() === '')) {
      const attemptRes = this.recordFailedAttempt();
      this.logAudit(
        'SUPER_ADMIN',
        cleanEmail,
        'LOGIN_FAILED',
        `Failed staff login attempt with email ${cleanEmail}.`
      );

      if (attemptRes.isNowLocked) {
        return {
          success: false,
          error: `Too many failed attempts. Admin portal is locked for 5 minutes.`,
          lockedRemainingSeconds: attemptRes.remainingSeconds
        };
      }

      return {
        success: false,
        error: `Email or password is incorrect. (${attemptRes.remainingAttempts} attempts remaining)`
      };
    }

    // Reset failed count on successful authentication
    this.resetFailedAttempts();

    const session: AdminSession = {
      email: cleanEmail,
      role: matchedRole,
      name: matchedName,
      loginTime: Date.now(),
      expiresAt: Date.now() + SESSION_DURATION_MS,
      isLocked: false
    };

    StorageService.set(STORE_KEYS.ADMIN_SESSION, session);
    this.logAudit(matchedRole, matchedName, 'LOGIN_SUCCESS', `Staff logged in successfully as ${matchedRole} (${cleanEmail})`);

    return { success: true, session };
  },

  getSession(): AdminSession | null {
    const session = StorageService.get<AdminSession | null>(STORE_KEYS.ADMIN_SESSION, null);
    if (!session) return null;

    if (Date.now() > session.expiresAt) {
      StorageService.remove(STORE_KEYS.ADMIN_SESSION);
      return null;
    }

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

  unlockScreen(password: string): boolean {
    const session = this.getSession();
    if (!session) return false;

    if (password === DEMO_ADMIN_PASSWORD) {
      session.isLocked = false;
      StorageService.set(STORE_KEYS.ADMIN_SESSION, session);
      this.logAudit(session.role, session.name, 'SCREEN_UNLOCKED', 'Admin console unlocked with valid password.');
      return true;
    }

    this.logAudit(session.role, session.name, 'UNLOCK_FAILED', 'Failed password attempt while unlocking screen.');
    return false;
  },

  logout(reason: string = 'USER_INITIATED'): void {
    const session = this.getSession();
    if (session) {
      this.logAudit(session.role, session.name, 'LOGOUT', `Logged out (${reason})`);
    }
    StorageService.remove(STORE_KEYS.ADMIN_SESSION);
  },

  // Audit Logs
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
      targetId
    };
    logs.unshift(entry); // Newest first
    // Keep last 500 records
    if (logs.length > 500) logs.pop();
    StorageService.set(STORE_KEYS.AUDIT_LOGS, logs);
  }
};
