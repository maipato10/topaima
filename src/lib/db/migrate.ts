/**
 * Plain-SQL migration runner.
 *
 * Applies every `db/migrations/NNNN_name.sql` file that hasn't run yet, in
 * order, each inside its own transaction, and records it in
 * `schema_migrations`. Re-running is safe: applied files are skipped.
 *
 * Kept free of path aliases and framework imports so it can run directly with
 * Node (`pnpm db:migrate`) as well as inside Jest.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ScriptDb } from "./types.ts";

export type MigrationResult = { applied: string[]; skipped: string[] };

const MIGRATION_FILE = /^\d{4}_[a-z0-9_]+\.sql$/;

export async function listMigrationFiles(dir: string) {
  const files = await readdir(dir);
  return files.filter((file) => MIGRATION_FILE.test(file)).sort();
}

export async function runMigrations(db: ScriptDb, dir: string): Promise<MigrationResult> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    text        PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  const { rows } = await db.query<{ version: string }>("SELECT version FROM schema_migrations");
  const done = new Set(rows.map((row) => row.version));
  const result: MigrationResult = { applied: [], skipped: [] };

  for (const file of await listMigrationFiles(dir)) {
    if (done.has(file)) {
      result.skipped.push(file);
      continue;
    }
    const sql = await readFile(join(dir, file), "utf8");
    // File names are validated by MIGRATION_FILE, so inlining the version is safe.
    try {
      await db.exec(`BEGIN;\n${sql}\nINSERT INTO schema_migrations (version) VALUES ('${file}');\nCOMMIT;`);
    } catch (error) {
      await db.exec("ROLLBACK;").catch(() => {});
      throw new Error(`Migration ${file} failed: ${(error as Error).message}`, { cause: error });
    }
    result.applied.push(file);
  }
  return result;
}
