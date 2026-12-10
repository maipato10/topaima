import type { PGlite } from "@electric-sql/pglite";
import {
  countEnquiriesByStatus,
  deleteEnquiry,
  getEnquiry,
  insertEnquiry,
  listEnquiries,
  markEmailDelivered,
  toEnquiry,
  updateEnquiryStatus,
} from "@/lib/enquiries/repository";
import type { NewEnquiry } from "@/lib/enquiries/types";
import { validEnquiry } from "../helpers/fixtures";
import { createTestDb, resetTestDb } from "../helpers/test-db";

const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";
const newEnquiry = (overrides: Partial<NewEnquiry> = {}): NewEnquiry => ({
  ...validEnquiry,
  source: "website",
  ...overrides,
});

describe("enquiries repository (SQL)", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await createTestDb();
  });
  afterAll(() => db.close());
  beforeEach(() => resetTestDb(db));

  /** Inserts enquiries with distinct, increasing created_at timestamps. */
  async function seed(count: number, status?: "in_progress" | "closed") {
    const ids: string[] = [];
    for (let i = 0; i < count; i++) {
      const { id } = await insertEnquiry(db, newEnquiry({ name: `Client ${i}` }));
      await db.query(`UPDATE enquiries SET created_at = now() - make_interval(mins => $2) WHERE id = $1`, [
        id,
        100 - i,
      ]);
      if (status) await updateEnquiryStatus(db, id, status);
      ids.push(id);
    }
    return ids;
  }

  describe("insertEnquiry", () => {
    it("stores an enquiry and returns it with database defaults", async () => {
      const enquiry = await insertEnquiry(db, newEnquiry({ ipHash: "abc123" }));
      expect(enquiry).toMatchObject({
        name: validEnquiry.name,
        company: validEnquiry.company,
        email: validEnquiry.email,
        status: "new",
        source: "website",
        emailDelivered: false,
      });
      expect(enquiry.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(new Date(enquiry.createdAt).toISOString()).toBe(enquiry.createdAt);
      expect(enquiry).not.toHaveProperty("ipHash");

      const { rows } = await db.query<{ ip_hash: string }>("SELECT ip_hash FROM enquiries WHERE id = $1", [
        enquiry.id,
      ]);
      expect(rows[0].ip_hash).toBe("abc123");
    });

    it("stores missing optional fields as NULL", async () => {
      const enquiry = await insertEnquiry(
        db,
        newEnquiry({ company: undefined, phone: undefined, budget: undefined, timeline: undefined }),
      );
      expect(enquiry).toMatchObject({ company: null, phone: null, budget: null, timeline: null });
    });

    it("treats input as data, never as SQL (parameterised queries)", async () => {
      const name = "Robert'); DROP TABLE enquiries; --";
      const enquiry = await insertEnquiry(db, newEnquiry({ name }));
      expect((await getEnquiry(db, enquiry.id))?.name).toBe(name);
      const { rows } = await db.query("SELECT count(*)::int AS n FROM enquiries");
      expect(rows[0]).toEqual({ n: 1 });
    });
  });

  describe("listEnquiries", () => {
    it("returns newest first with the total count", async () => {
      const ids = await seed(3);
      const { items, total } = await listEnquiries(db, { limit: 10, offset: 0 });
      expect(total).toBe(3);
      expect(items.map((e) => e.id)).toEqual([...ids].reverse());
    });

    it("paginates with limit and offset", async () => {
      const ids = (await seed(5)).reverse();
      const page2 = await listEnquiries(db, { limit: 2, offset: 2 });
      expect(page2.items.map((e) => e.id)).toEqual(ids.slice(2, 4));
      expect(page2.total).toBe(5);
    });

    it("still reports the total when the offset is past the end", async () => {
      await seed(2);
      expect(await listEnquiries(db, { limit: 10, offset: 50 })).toEqual({ items: [], total: 2 });
    });

    it("filters by status", async () => {
      await seed(2);
      const closed = await seed(1, "closed");
      const result = await listEnquiries(db, { status: "closed", limit: 10, offset: 0 });
      expect(result.total).toBe(1);
      expect(result.items.map((e) => e.id)).toEqual(closed);
    });

    it("returns an empty page for an empty table", async () => {
      expect(await listEnquiries(db, { limit: 10, offset: 0 })).toEqual({ items: [], total: 0 });
    });
  });

  describe("getEnquiry / updateEnquiryStatus / markEmailDelivered / deleteEnquiry", () => {
    it("gets by id, or null when missing", async () => {
      const [id] = await seed(1);
      expect((await getEnquiry(db, id))?.id).toBe(id);
      expect(await getEnquiry(db, UNKNOWN_ID)).toBeNull();
    });

    it("updates the status and bumps updated_at", async () => {
      const [id] = await seed(1);
      await db.query(`UPDATE enquiries SET updated_at = now() - interval '1 hour' WHERE id = $1`, [id]);
      const before = (await getEnquiry(db, id))!;

      const updated = await updateEnquiryStatus(db, id, "in_progress");
      expect(updated?.status).toBe("in_progress");
      expect(Date.parse(updated!.updatedAt)).toBeGreaterThan(Date.parse(before.updatedAt));
      expect(await updateEnquiryStatus(db, UNKNOWN_ID, "closed")).toBeNull();
    });

    it("marks email as delivered", async () => {
      const [id] = await seed(1);
      await markEmailDelivered(db, id);
      expect((await getEnquiry(db, id))?.emailDelivered).toBe(true);
    });

    it("deletes permanently and reports whether a row was removed", async () => {
      const [id] = await seed(1);
      expect(await deleteEnquiry(db, id)).toBe(true);
      expect(await getEnquiry(db, id)).toBeNull();
      expect(await deleteEnquiry(db, id)).toBe(false);
    });
  });

  describe("countEnquiriesByStatus", () => {
    it("counts every status, including zeroes", async () => {
      await seed(2);
      await seed(1, "closed");
      expect(await countEnquiriesByStatus(db)).toEqual({ new: 2, in_progress: 0, closed: 1 });
    });
  });

  describe("toEnquiry", () => {
    it("accepts string timestamps from drivers that don't parse dates", () => {
      const enquiry = toEnquiry({
        id: UNKNOWN_ID,
        name: "A",
        company: null,
        email: "a@b.co",
        phone: null,
        service: "x",
        budget: null,
        timeline: null,
        message: "m",
        status: "new",
        source: "api",
        email_delivered: false,
        created_at: "2026-01-02T03:04:05Z",
        updated_at: "2026-01-02T03:04:05Z",
      });
      expect(enquiry.createdAt).toBe("2026-01-02T03:04:05.000Z");
    });
  });
});
