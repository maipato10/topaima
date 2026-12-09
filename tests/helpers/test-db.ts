import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { runMigrations } from "@/lib/db/migrate";

export const MIGRATIONS_DIR = join(process.cwd(), "db", "migrations");

/** A fresh, fully migrated in-memory PostgreSQL database (PGlite). */
export async function createTestDb() {
  const db = new PGlite();
  await runMigrations(db, MIGRATIONS_DIR);
  return db;
}

/** Empties every application table between tests. */
export async function resetTestDb(db: PGlite) {
  await db.exec("TRUNCATE enquiries, rate_limit_hits RESTART IDENTITY;");
}
