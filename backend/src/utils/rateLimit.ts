import { pool } from '../db/databasePg';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * DB-backed fixed-window rate limiter keyed by an arbitrary string (e.g. IP + endpoint).
 * Safe for serverless because state lives in PostgreSQL, not memory.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const resetAt = windowStart + windowMs;
  const id = `rl_${Buffer.from(key).toString('hex')}_${windowStart}`;

  const existing = await pool.query('SELECT count FROM rate_limits WHERE id = $1', [id]);
  const row = existing.rows[0];

  if (!row) {
    await pool.query(
      `INSERT INTO rate_limits (id, key, window_start, count, updated_at)
       VALUES ($1, $2, $3, 1, $4)`,
      [id, key, windowStart, new Date().toISOString()],
    );
    return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
  }

  const count = Number(row.count) + 1;
  await pool.query(
    `UPDATE rate_limits SET count = $1, updated_at = $2 WHERE id = $3`,
    [count, new Date().toISOString(), id],
  );

  const allowed = count <= limit;
  return { allowed, remaining: Math.max(0, limit - count), resetAt };
}

/**
 * Prune stale rate-limit windows. Call occasionally (e.g. on startup or a cron route).
 */
export async function pruneRateLimits(olderThanMs = 2 * 24 * 60 * 60 * 1000): Promise<void> {
  await pool.query('DELETE FROM rate_limits WHERE window_start < $1', [
    Date.now() - olderThanMs,
  ]);
}
