/**
 * Sliding-window rate limiting.
 *
 * - `createDbRateLimiter`: backed by PostgreSQL, so the limit holds across
 *   every server instance. Used whenever DATABASE_URL is configured.
 * - `createMemoryRateLimiter`: per-instance fallback when there's no database.
 */
import type { Db } from "@/lib/db/types";

export type RateLimiter = (key: string, max: number, windowMs: number) => Promise<{ ok: boolean }>;

export function createDbRateLimiter(db: Db, now: () => Date = () => new Date()): RateLimiter {
  return async (key, max, windowMs) => {
    const at = now();
    // Count recent hits and record this one only if it's within the limit,
    // in a single statement.
    const { rows } = await db.query<{ allowed: boolean }>(
      `WITH recent AS (
         SELECT count(*) AS hits
           FROM rate_limit_hits
          WHERE key = $1 AND hit_at > $2::timestamptz - make_interval(secs => $3)
       ), inserted AS (
         INSERT INTO rate_limit_hits (key, hit_at)
         SELECT $1, $2::timestamptz FROM recent WHERE recent.hits < $4
         RETURNING 1
       )
       SELECT EXISTS (SELECT 1 FROM inserted) AS allowed`,
      [key, at.toISOString(), windowMs / 1000, max],
    );

    // Occasionally prune entries older than a day.
    if (Math.random() < 0.02) {
      await db.query(`DELETE FROM rate_limit_hits WHERE hit_at < $1::timestamptz - interval '1 day'`, [
        at.toISOString(),
      ]);
    }
    return { ok: Boolean(rows[0]?.allowed) };
  };
}

export function createMemoryRateLimiter(now: () => number = () => Date.now()): RateLimiter {
  const hits = new Map<string, number[]>();
  return async (key, max, windowMs) => {
    const at = now();
    const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return { ok: false };
    }
    recent.push(at);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, times] of hits) if (times.every((t) => at - t >= windowMs)) hits.delete(k);
    }
    return { ok: true };
  };
}
