/**
 * Applies pending SQL migrations from db/migrations to DATABASE_URL.
 * Usage: pnpm db:migrate   (reads .env.local when present)
 */
import { join } from "node:path";
import pg from "pg";
import { runMigrations } from "../src/lib/db/migrate.ts";
import type { ScriptDb } from "../src/lib/db/types.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env.local or the environment.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  const db: ScriptDb = {
    query: async (text, params) => client.query(text, params) as never,
    exec: (sql) => client.query(sql),
  };
  const result = await runMigrations(db, join(import.meta.dirname, "..", "db", "migrations"));
  for (const file of result.applied) console.log(`✓ applied ${file}`);
  if (result.applied.length === 0) console.log(`✓ database up to date (${result.skipped.length} migrations)`);
} finally {
  await client.end();
}
