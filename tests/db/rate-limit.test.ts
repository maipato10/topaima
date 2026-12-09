import type { PGlite } from "@electric-sql/pglite";
import { createDbRateLimiter, createMemoryRateLimiter } from "@/lib/contact/rate-limit";
import { createTestDb, resetTestDb } from "../helpers/test-db";

const MINUTE = 60_000;

describe("rate limiting", () => {
  describe("in-memory limiter", () => {
    it("allows up to max hits inside the window, then blocks", async () => {
      let now = 0;
      const limit = createMemoryRateLimiter(() => now);
      for (let i = 0; i < 3; i++) expect(await limit("ip-1", 3, 10 * MINUTE)).toEqual({ ok: true });
      expect(await limit("ip-1", 3, 10 * MINUTE)).toEqual({ ok: false });

      now += 10 * MINUTE; // the window slides past the first hits
      expect(await limit("ip-1", 3, 10 * MINUTE)).toEqual({ ok: true });
    });

    it("tracks keys independently", async () => {
      const limit = createMemoryRateLimiter(() => 0);
      expect(await limit("a", 1, MINUTE)).toEqual({ ok: true });
      expect(await limit("a", 1, MINUTE)).toEqual({ ok: false });
      expect(await limit("b", 1, MINUTE)).toEqual({ ok: true });
    });

    it("prunes expired keys when the map grows large", async () => {
      let now = 0;
      const limit = createMemoryRateLimiter(() => now);
      for (let i = 0; i <= 5000; i++) await limit(`k${i}`, 1, MINUTE);
      now = 2 * MINUTE;
      await limit("fresh", 1, MINUTE); // triggers pruning
      // An old key is usable again after pruning.
      expect(await limit("k1", 1, MINUTE)).toEqual({ ok: true });
    });
  });

  describe("PostgreSQL limiter", () => {
    let db: PGlite;
    beforeAll(async () => {
      db = await createTestDb();
    });
    afterAll(() => db.close());
    beforeEach(() => resetTestDb(db));

    it("allows up to max hits inside the window, then blocks", async () => {
      let now = new Date("2026-06-01T10:00:00Z");
      const limit = createDbRateLimiter(db, () => now);
      for (let i = 0; i < 5; i++) {
        expect(await limit("enquiry:abc", 5, 10 * MINUTE)).toEqual({ ok: true });
        now = new Date(now.getTime() + 1000);
      }
      expect(await limit("enquiry:abc", 5, 10 * MINUTE)).toEqual({ ok: false });

      // Blocked attempts are not recorded.
      const { rows } = await db.query("SELECT count(*)::int AS n FROM rate_limit_hits");
      expect(rows[0]).toEqual({ n: 5 });

      now = new Date("2026-06-01T10:10:01Z");
      expect(await limit("enquiry:abc", 5, 10 * MINUTE)).toEqual({ ok: true });
    });

    it("is shared across limiter instances (multiple servers)", async () => {
      const now = () => new Date("2026-06-01T10:00:00Z");
      const serverA = createDbRateLimiter(db, now);
      const serverB = createDbRateLimiter(db, now);
      expect(await serverA("enquiry:x", 2, MINUTE)).toEqual({ ok: true });
      expect(await serverB("enquiry:x", 2, MINUTE)).toEqual({ ok: true });
      expect(await serverA("enquiry:x", 2, MINUTE)).toEqual({ ok: false });
      expect(await serverB("enquiry:y", 2, MINUTE)).toEqual({ ok: true });
    });

    it("occasionally prunes hits older than a day", async () => {
      await db.query(`INSERT INTO rate_limit_hits (key, hit_at) VALUES ('old', '2026-05-01T00:00:00Z')`);
      const random = jest.spyOn(Math, "random").mockReturnValue(0);
      try {
        await createDbRateLimiter(db, () => new Date("2026-06-01T10:00:00Z"))("new", 5, MINUTE);
      } finally {
        random.mockRestore();
      }
      const { rows } = await db.query<{ key: string }>("SELECT key FROM rate_limit_hits");
      expect(rows.map((r) => r.key)).toEqual(["new"]);
    });
  });
});
