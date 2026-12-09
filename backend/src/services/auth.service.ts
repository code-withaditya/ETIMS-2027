import { pool as db } from '../db/databasePg';

export const AuthService = {
  async logAudit(role: string, userName: string, action: string, details: string, userId = 'SYSTEM'): Promise<void> {
    try {
      const id = `AUD-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      const timestamp = new Date().toISOString();
      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, timestamp, userId, userName, role, action, details]
      );
    } catch (err) {
      console.error('[AuthService.logAudit Error]:', err);
    }
  },
};
