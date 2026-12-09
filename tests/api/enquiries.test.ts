import type { PGlite } from "@electric-sql/pglite";
import { DELETE, GET as GET_ONE, PATCH } from "@/app/api/enquiries/[id]/route";
import { GET as LIST, POST } from "@/app/api/enquiries/route";
import { GET as HEALTH } from "@/app/api/health/route";
import * as send from "@/lib/contact/send";
import { ADMIN_HEADERS, jsonRequest, validEnquiry } from "../helpers/fixtures";
import { createTestDb, resetTestDb } from "../helpers/test-db";

// The route handlers run for real against PGlite; only external services are mocked.
let mockDb: PGlite | null = null;
jest.mock("@/lib/db/client", () => ({
  getDb: () => mockDb,
  pingDb: async (db: { query: (sql: string) => Promise<unknown> }) => {
    await db.query("SELECT 1");
    return 1;
  },
}));
jest.mock("@/lib/contact/send", () => ({
  isEmailConfigured: jest.fn(() => true),
  sendContactEmail: jest.fn(async () => {}),
}));
jest.mock("next/server", () => ({ connection: async () => {} }));
// No live DNS in tests; the domain check has its own unit tests.
jest.mock("@/lib/contact/email-domain", () => ({
  ...jest.requireActual("@/lib/contact/email-domain"),
  checkEmailDomain: jest.fn(async () => "ok"),
}));
const sendMock = jest.mocked(send);

let db: PGlite;
beforeAll(async () => {
  db = await createTestDb();
});
afterAll(() => db.close());
beforeEach(async () => {
  mockDb = db;
  await resetTestDb(db);
  jest.clearAllMocks();
  sendMock.isEmailConfigured.mockReturnValue(true);
  sendMock.sendContactEmail.mockResolvedValue();
});

let ipCounter = 0;
/** POST an enquiry from a unique IP so rate limiting doesn't interfere. */
async function createEnquiry(overrides: Record<string, unknown> = {}, ip = `203.0.113.${++ipCounter % 250}`) {
  const response = await POST(
    jsonRequest("/api/enquiries", {
      method: "POST",
      body: { ...validEnquiry, ...overrides },
      headers: { "x-forwarded-for": ip },
    }),
  );
  return { response, body: await response.json() };
}

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";

describe("POST /api/enquiries", () => {
  it("201: stores the enquiry and emails it", async () => {
    const { response, body } = await createEnquiry();
    expect(response.status).toBe(201);
    expect(body).toEqual({ data: { id: expect.stringMatching(/^[0-9a-f-]{36}$/), received: true } });

    const { rows } = await db.query<{
      name: string;
      source: string;
      email_delivered: boolean;
      ip_hash: string;
    }>("SELECT name, source, email_delivered, ip_hash FROM enquiries WHERE id = $1", [body.data.id]);
    expect(rows[0]).toMatchObject({ name: validEnquiry.name, source: "api", email_delivered: true });
    expect(rows[0].ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(sendMock.sendContactEmail).toHaveBeenCalledTimes(1);
  });

  it("400: rejects a body that isn't a JSON object", async () => {
    for (const body of ["{oops", "[1,2]", "null"]) {
      const response = await POST(jsonRequest("/api/enquiries", { method: "POST", body }));
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("bad_request");
    }
  });

  it("400: returns per-field validation errors", async () => {
    const { response, body } = await createEnquiry({ email: "nope", service: "Mining" });
    expect(response.status).toBe(400);
    expect(body.error).toEqual({
      code: "validation_failed",
      message: "Some fields are invalid.",
      fields: { email: "Please enter a valid email address.", service: expect.any(String) },
    });
    expect((await db.query("SELECT 1 FROM enquiries")).rows).toHaveLength(0);
  });

  it("201 without storing when the honeypot is filled", async () => {
    const { response, body } = await createEnquiry({ website: "https://spam.example" });
    expect(response.status).toBe(201);
    expect(body.data).toEqual({ id: null, received: true });
    expect((await db.query("SELECT 1 FROM enquiries")).rows).toHaveLength(0);
    expect(sendMock.sendContactEmail).not.toHaveBeenCalled();
  });

  it("429: rate limits by IP after 5 enquiries in the window", async () => {
    for (let i = 0; i < 5; i++) expect((await createEnquiry({}, "198.51.100.99")).response.status).toBe(201);
    const { response, body } = await createEnquiry({}, "198.51.100.99");
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("600");
    expect(body.error.code).toBe("rate_limited");
    // A different visitor is unaffected.
    expect((await createEnquiry({}, "198.51.100.100")).response.status).toBe(201);
  });

  it("503: when neither the database nor email is available", async () => {
    mockDb = null;
    sendMock.isEmailConfigured.mockReturnValue(false);
    const { response, body } = await createEnquiry();
    expect(response.status).toBe(503);
    expect(body.error.code).toBe("service_unavailable");
  });
});

describe("GET /api/enquiries (admin)", () => {
  const list = (query = "", headers: Record<string, string> = ADMIN_HEADERS) =>
    LIST(jsonRequest(`/api/enquiries${query}`, { headers }));

  it("401 without a valid token", async () => {
    expect((await list("", {})).status).toBe(401);
    expect((await list("", { authorization: "Bearer nope" })).status).toBe(401);
  });

  it("lists enquiries newest first with pagination meta and status counts", async () => {
    const first = (await createEnquiry({ name: "First Client" })).body.data.id;
    await db.query("UPDATE enquiries SET created_at = now() - interval '1 hour' WHERE id = $1", [first]);
    const second = (await createEnquiry({ name: "Second Client" })).body.data.id;

    const response = await list("?pageSize=1");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    expect(body.data.map((e: { id: string }) => e.id)).toEqual([second]);
    expect(body.meta).toEqual({
      page: 1,
      pageSize: 1,
      total: 2,
      totalPages: 2,
      counts: { new: 2, in_progress: 0, closed: 0 },
    });
    expect(body.data[0]).not.toHaveProperty("ipHash");

    const page2 = await (await list("?pageSize=1&page=2")).json();
    expect(page2.data.map((e: { id: string }) => e.id)).toEqual([first]);
  });

  it("filters by status", async () => {
    const { body } = await createEnquiry();
    await createEnquiry();
    await PATCH(
      jsonRequest("/x", { method: "PATCH", body: { status: "closed" }, headers: ADMIN_HEADERS }),
      ctx(body.data.id),
    );

    const closed = await (await list("?status=closed")).json();
    expect(closed.data).toHaveLength(1);
    expect(closed.meta).toMatchObject({ total: 1, counts: { new: 1, closed: 1 } });
  });

  it("400 for invalid query parameters", async () => {
    const response = await list("?status=done&pageSize=1000");
    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({
      status: expect.stringContaining("status must be one of"),
      pageSize: "pageSize must be between 1 and 100.",
    });
  });

  it("503 when the database isn't configured", async () => {
    mockDb = null;
    const response = await list();
    expect(response.status).toBe(503);
    expect((await response.json()).error.code).toBe("not_configured");
  });
});

describe("/api/enquiries/:id (admin)", () => {
  it("GET returns one enquiry, 404 when missing, 400 for a bad id", async () => {
    const { body } = await createEnquiry();
    const response = await GET_ONE(jsonRequest("/x", { headers: ADMIN_HEADERS }), ctx(body.data.id));
    expect(response.status).toBe(200);
    expect((await response.json()).data).toMatchObject({
      id: body.data.id,
      email: validEnquiry.email,
      status: "new",
      emailDelivered: true,
    });

    expect((await GET_ONE(jsonRequest("/x", { headers: ADMIN_HEADERS }), ctx(UNKNOWN_ID))).status).toBe(404);
    expect((await GET_ONE(jsonRequest("/x", { headers: ADMIN_HEADERS }), ctx("not-a-uuid"))).status).toBe(
      400,
    );
  });

  it("PATCH updates the status", async () => {
    const { body } = await createEnquiry();
    const response = await PATCH(
      jsonRequest("/x", { method: "PATCH", body: { status: "in_progress" }, headers: ADMIN_HEADERS }),
      ctx(body.data.id),
    );
    expect(response.status).toBe(200);
    expect((await response.json()).data.status).toBe("in_progress");
  });

  it("PATCH validates the body and 404s for unknown ids", async () => {
    const { body } = await createEnquiry();
    const bad = await PATCH(
      jsonRequest("/x", { method: "PATCH", body: { status: "archived" }, headers: ADMIN_HEADERS }),
      ctx(body.data.id),
    );
    expect(bad.status).toBe(400);
    expect((await bad.json()).error.fields).toHaveProperty("status");

    const missing = await PATCH(
      jsonRequest("/x", { method: "PATCH", body: { status: "closed" }, headers: ADMIN_HEADERS }),
      ctx(UNKNOWN_ID),
    );
    expect(missing.status).toBe(404);
  });

  it("DELETE removes the enquiry permanently (204, then 404)", async () => {
    const { body } = await createEnquiry();
    const first = await DELETE(
      jsonRequest("/x", { method: "DELETE", headers: ADMIN_HEADERS }),
      ctx(body.data.id),
    );
    expect(first.status).toBe(204);
    const second = await DELETE(
      jsonRequest("/x", { method: "DELETE", headers: ADMIN_HEADERS }),
      ctx(body.data.id),
    );
    expect(second.status).toBe(404);
  });

  it("every method requires admin auth and a database", async () => {
    const { body } = await createEnquiry();
    for (const handler of [GET_ONE, PATCH, DELETE]) {
      expect((await handler(jsonRequest("/x"), ctx(body.data.id))).status).toBe(401);
    }
    mockDb = null;
    expect((await GET_ONE(jsonRequest("/x", { headers: ADMIN_HEADERS }), ctx(body.data.id))).status).toBe(
      503,
    );
  });
});

describe("database failures", () => {
  it("return a JSON 503 instead of an unhandled 500", async () => {
    const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
    mockDb = { query: async () => Promise.reject(new Error("ECONNRESET")) } as unknown as PGlite;
    const id = "11111111-1111-4111-8111-111111111111";
    const responses = [
      await LIST(jsonRequest("/api/enquiries", { headers: ADMIN_HEADERS })),
      await GET_ONE(jsonRequest("/x", { headers: ADMIN_HEADERS }), ctx(id)),
      await PATCH(
        jsonRequest("/x", { method: "PATCH", body: { status: "closed" }, headers: ADMIN_HEADERS }),
        ctx(id),
      ),
      await DELETE(jsonRequest("/x", { method: "DELETE", headers: ADMIN_HEADERS }), ctx(id)),
    ];
    for (const response of responses) {
      expect(response.status).toBe(503);
      expect(response.headers.get("retry-after")).toBe("30");
      expect((await response.json()).error.code).toBe("database_unavailable");
    }
    expect(errorLog).toHaveBeenCalledTimes(4);
    errorLog.mockRestore();
  });
});

describe("GET /api/health", () => {
  it("reports the database as up", async () => {
    const response = await HEALTH();
    expect(response.status).toBe(200);
    expect((await response.json()).data).toEqual({ status: "ok", database: "up", latencyMs: 1 });
  });

  it("reports when no database is configured", async () => {
    mockDb = null;
    expect((await (await HEALTH()).json()).data).toEqual({ status: "ok", database: "not_configured" });
  });

  it("503 when the database is unreachable", async () => {
    mockDb = { query: async () => Promise.reject(new Error("ECONNREFUSED")) } as unknown as PGlite;
    const response = await HEALTH();
    expect(response.status).toBe(503);
    expect((await response.json()).data).toEqual({ status: "degraded", database: "down" });
  });
});
