import { db } from '../db/database';

export const AuthService = {
  async logAudit(role: string, userName: string, action: string, details: string, userId = 'SYSTEM'): Promise<void> {
    try {
      const id = `AUD-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      const timestamp = new Date().toISOString();
      db.prepare(`
        INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, timestamp, userId, userName, role, action, details);
    } catch (err) {
      console.error('[AuthService.logAudit Error]:', err);
    }
  }
};
