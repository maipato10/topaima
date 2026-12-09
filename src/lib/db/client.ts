import "server-only";
import { Pool } from "pg";
import type { Db } from "./types";

const globalForDb = globalThis as typeof globalThis & { __topaimaPool?: Pool };

/**
 * Shared PostgreSQL connection pool, created on first use.
 * Returns `null` when DATABASE_URL isn't set, so the site still runs
 * (enquiries are then only emailed, not stored).
 */
export function getDb(): Db | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  globalForDb.__topaimaPool ??= new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  return globalForDb.__topaimaPool;
}

/** Lightweight connectivity check for the health endpoint. */
export async function pingDb(db: Db) {
  const started = performance.now();
  await db.query("SELECT 1");
  return Math.round(performance.now() - started);
}
