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

  try {
    const res = await pool.query(
      `INSERT INTO rate_limits (id, key, window_start, count, updated_at)
       VALUES ($1, $2, $3, 1, $4)
       ON CONFLICT (id) DO UPDATE SET count = rate_limits.count + 1, updated_at = EXCLUDED.updated_at
       RETURNING count`,
      [id, key, windowStart, new Date().toISOString()]
    );
    const count = Number(res.rows[0]?.count || 1);
    const allowed = count <= limit;
    return { allowed, remaining: Math.max(0, limit - count), resetAt };
  } catch (err) {
    console.error('[RateLimit Error - Fail Open]', err);
    return { allowed: true, remaining: limit, resetAt };
  }
}

/**
 * Prune stale rate-limit windows. Call occasionally (e.g. on startup or a cron route).
 */
export async function pruneRateLimits(olderThanMs = 2 * 24 * 60 * 60 * 1000): Promise<void> {
  await pool.query('DELETE FROM rate_limits WHERE window_start < $1', [
    Date.now() - olderThanMs,
  ]);
}
