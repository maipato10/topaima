/**
 * The minimal database surface the app depends on. Satisfied by a `pg` Pool or
 * Client in production and by PGlite (real Postgres in WebAssembly) in tests.
 * Every query is parameterised ($1, $2, …); never interpolate values into SQL.
 */
export type Db = {
  query<Row = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
};

/** A connection that can also run multi-statement SQL scripts (migrations). */
export type ScriptDb = Db & {
  exec(sql: string): Promise<unknown>;
};
