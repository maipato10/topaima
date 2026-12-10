import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { listMigrationFiles, runMigrations } from "@/lib/db/migrate";
import { MIGRATIONS_DIR } from "../helpers/test-db";

describe("SQL migrations", () => {
  let db: PGlite;
  beforeEach(() => {
    db = new PGlite();
  });
  afterEach(() => db.close());

  it("lists migration files in order", async () => {
    expect(await listMigrationFiles(MIGRATIONS_DIR)).toEqual([
      "0001_create_enquiries.sql",
      "0002_create_rate_limit_hits.sql",
      "0003_add_enquiry_timeline.sql",
    ]);
  });

  it("applies every migration once and records it", async () => {
    const first = await runMigrations(db, MIGRATIONS_DIR);
    expect(first.applied).toHaveLength(3);

    const second = await runMigrations(db, MIGRATIONS_DIR);
    expect(second).toEqual({ applied: [], skipped: first.applied });

    const { rows } = await db.query<{ version: string }>("SELECT version FROM schema_migrations ORDER BY 1");
    expect(rows.map((r) => r.version)).toEqual(first.applied);
  });

  it("creates the expected tables, defaults and indexes", async () => {
    await runMigrations(db, MIGRATIONS_DIR);
    const { rows: columns } = await db.query<{ column_name: string; column_default: string | null }>(
      `SELECT column_name, column_default FROM information_schema.columns
        WHERE table_name = 'enquiries' ORDER BY ordinal_position`,
    );
    expect(columns.map((c) => c.column_name)).toEqual([
      "id",
      "name",
      "company",
      "email",
      "phone",
      "service",
      "budget",
      "message",
      "status",
      "source",
      "email_delivered",
      "ip_hash",
      "created_at",
      "updated_at",
      "timeline",
    ]);
    expect(columns.find((c) => c.column_name === "status")?.column_default).toContain("new");

    const { rows: indexes } = await db.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE tablename IN ('enquiries', 'rate_limit_hits') ORDER BY 1`,
    );
    expect(indexes.map((i) => i.indexname)).toEqual(
      expect.arrayContaining([
        "enquiries_created_at_idx",
        "enquiries_status_created_at_idx",
        "rate_limit_hits_key_hit_at_idx",
      ]),
    );
  });

  it("enforces CHECK constraints at the database level", async () => {
    await runMigrations(db, MIGRATIONS_DIR);
    const insert = (overrides: Record<string, unknown>) => {
      const row = {
        name: "Ada",
        email: "ada@example.com",
        service: "AI Integration",
        message: "x".repeat(25),
        status: "new",
        ...overrides,
      };
      return db.query(
        "INSERT INTO enquiries (name, email, service, message, status) VALUES ($1, $2, $3, $4, $5)",
        [row.name, row.email, row.service, row.message, row.status],
      );
    };
    await expect(insert({})).resolves.toBeDefined();
    await expect(insert({ status: "archived" })).rejects.toThrow(/check constraint/i);
    await expect(insert({ name: "A" })).rejects.toThrow(/check constraint/i);
    await expect(insert({ email: "not-an-email" })).rejects.toThrow(/check constraint/i);
    await expect(insert({ message: "too short" })).rejects.toThrow(/check constraint/i);
  });

  it("rolls back a failing migration and reports which file failed", async () => {
    const dir = await mkdtemp(join(tmpdir(), "topaima-migrations-"));
    await writeFile(join(dir, "0001_ok.sql"), "CREATE TABLE ok_table (id int);");
    await writeFile(
      join(dir, "0002_broken.sql"),
      "CREATE TABLE half (id int);\nSELECT * FROM missing_table;",
    );
    await writeFile(join(dir, "notes.txt"), "ignored");

    await expect(runMigrations(db, dir)).rejects.toThrow("Migration 0002_broken.sql failed");

    const { rows } = await db.query<{ version: string }>("SELECT version FROM schema_migrations");
    expect(rows.map((r) => r.version)).toEqual(["0001_ok.sql"]);
    const { rows: half } = await db.query("SELECT to_regclass('half') AS t");
    expect(half[0]).toEqual({ t: null });
  });
});
