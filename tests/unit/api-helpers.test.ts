import { requireAdmin } from "@/lib/api/auth";
import {
  enquiryIdSchema,
  issuesToFields,
  listQuerySchema,
  updateEnquirySchema,
} from "@/lib/api/enquiry-params";
import { getClientIp, readJson } from "@/lib/api/request";
import { apiError, noContent, ok } from "@/lib/api/responses";
import { ADMIN_HEADERS, jsonRequest } from "../helpers/fixtures";

describe("requireAdmin", () => {
  const original = process.env.ADMIN_API_TOKEN;
  afterEach(() => {
    process.env.ADMIN_API_TOKEN = original;
  });

  it("allows the correct bearer token", () => {
    expect(requireAdmin(jsonRequest("/x", { headers: ADMIN_HEADERS }))).toBeNull();
    expect(requireAdmin(jsonRequest("/x", { headers: { authorization: `bearer ${original}` } }))).toBeNull();
  });

  it.each([
    ["no header", {}],
    ["wrong token", { authorization: "Bearer wrong-token" }],
    ["wrong scheme", { authorization: `Basic ${original}` }],
    ["empty token", { authorization: "Bearer " }],
  ])("returns 401 for %s", async (_label, headers) => {
    const response = requireAdmin(jsonRequest("/x", { headers }))!;
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toContain("Bearer");
    expect(await response.json()).toEqual({ error: { code: "unauthorized", message: expect.any(String) } });
  });

  it.each([
    ["unset", undefined],
    ["too short", "short-token"],
  ])("disables the admin API (503) when the token is %s", async (_label, token) => {
    if (token === undefined) delete process.env.ADMIN_API_TOKEN;
    else process.env.ADMIN_API_TOKEN = token;
    const response = requireAdmin(jsonRequest("/x", { headers: { authorization: "Bearer short-token" } }))!;
    expect(response.status).toBe(503);
    expect((await response.json()).error.code).toBe("not_configured");
  });
});

describe("responses", () => {
  it("wraps data (and optional meta) with no-store caching", async () => {
    const response = ok({ a: 1 }, { status: 201, meta: { page: 1 } });
    expect(response.status).toBe(201);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ data: { a: 1 }, meta: { page: 1 } });
    expect(await ok([1]).json()).toEqual({ data: [1] });
  });

  it("builds error envelopes with optional fields and headers", async () => {
    const response = apiError(429, "rate_limited", "Slow down", {
      fields: { a: "b" },
      headers: { "Retry-After": "60" },
    });
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(await response.json()).toEqual({
      error: { code: "rate_limited", message: "Slow down", fields: { a: "b" } },
    });
  });

  it("returns an empty 204", async () => {
    const response = noContent();
    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });
});

describe("request helpers", () => {
  it.each([
    [{ "x-forwarded-for": "203.0.113.1, 10.0.0.1" }, "203.0.113.1"],
    [{ "x-real-ip": " 203.0.113.2 " }, "203.0.113.2"],
    [{ "cf-connecting-ip": "203.0.113.3" }, "203.0.113.3"],
    [{}, "unknown"],
  ])("getClientIp(%j) → %s", (headers, expected) => {
    expect(getClientIp(new Headers(headers))).toBe(expected);
  });

  it("readJson parses JSON and returns undefined for invalid bodies", async () => {
    expect(await readJson(jsonRequest("/x", { method: "POST", body: { a: 1 } }))).toEqual({ a: 1 });
    expect(await readJson(jsonRequest("/x", { method: "POST", body: "{not json" }))).toBeUndefined();
  });
});

describe("enquiry params", () => {
  it("validates UUIDs", () => {
    expect(enquiryIdSchema.safeParse("11111111-1111-4111-8111-111111111111").success).toBe(true);
    expect(enquiryIdSchema.safeParse("123").success).toBe(false);
  });

  it("applies list defaults and coerces numbers", () => {
    expect(listQuerySchema.parse({})).toEqual({ page: 1, pageSize: 20 });
    expect(listQuerySchema.parse({ status: "closed", page: "3", pageSize: "50" })).toEqual({
      status: "closed",
      page: 3,
      pageSize: 50,
    });
  });

  it("reports readable errors per field", () => {
    const result = listQuerySchema.safeParse({ status: "done", page: "0", pageSize: "500" });
    expect(issuesToFields(result.error!)).toEqual({
      status: "status must be one of: new, in_progress, closed.",
      page: "page must be 1 or more.",
      pageSize: "pageSize must be between 1 and 100.",
    });
  });

  it("requires a valid status when updating, and uses 'body' for root errors", () => {
    expect(updateEnquirySchema.parse({ status: "in_progress" })).toEqual({ status: "in_progress" });
    expect(issuesToFields(updateEnquirySchema.safeParse(undefined).error!)).toEqual({
      body: "Request body must be a JSON object.",
    });
  });
});
