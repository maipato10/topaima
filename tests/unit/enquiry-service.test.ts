import type { RateLimiter } from "@/lib/contact/rate-limit";
import type { Db } from "@/lib/db/types";
import * as repository from "@/lib/enquiries/repository";
import { type EnquiryDeps, hashIp, submitEnquiry } from "@/lib/enquiries/service";
import type { Enquiry } from "@/lib/enquiries/types";
import { validEnquiry } from "../helpers/fixtures";

jest.mock("@/lib/enquiries/repository");
const repo = jest.mocked(repository);

const NOW = 1_780_000_000_000;
const fakeDb = {} as Db;
const stored = { id: "11111111-1111-4111-8111-111111111111" } as Enquiry;

function makeDeps(overrides: Partial<EnquiryDeps> = {}) {
  const rateLimit = jest.fn<ReturnType<RateLimiter>, Parameters<RateLimiter>>(async () => ({ ok: true }));
  const sendEmail = jest.fn(async () => {});
  const log = { error: jest.fn(), warn: jest.fn() };
  return {
    rateLimit,
    sendEmail,
    log,
    deps: { db: fakeDb, rateLimit, sendEmail, log, now: () => NOW, ...overrides },
  };
}

const website = { source: "website" as const, ip: "198.51.100.7", startedAt: NOW - 10_000 };
const api = { source: "api" as const, ip: "198.51.100.7" };

beforeEach(() => {
  jest.resetAllMocks();
  repo.insertEnquiry.mockResolvedValue(stored);
  repo.markEmailDelivered.mockResolvedValue();
});

describe("submitEnquiry", () => {
  it("stores, emails and marks delivery for a valid website enquiry", async () => {
    const { deps, sendEmail, rateLimit } = makeDeps();
    const result = await submitEnquiry(validEnquiry, website, deps);

    expect(result).toEqual({ status: "accepted", id: stored.id, stored: true, emailed: true });
    expect(rateLimit).toHaveBeenCalledWith(`enquiry:${hashIp(website.ip)}`, 5, 10 * 60_000);
    expect(repo.insertEnquiry).toHaveBeenCalledWith(
      fakeDb,
      expect.objectContaining({ name: validEnquiry.name, source: "website", ipHash: hashIp(website.ip) }),
    );
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ email: validEnquiry.email }));
    expect(repo.markEmailDelivered).toHaveBeenCalledWith(fakeDb, stored.id);
  });

  it("silently accepts honeypot submissions without storing or sending", async () => {
    const { deps, sendEmail, rateLimit } = makeDeps();
    const result = await submitEnquiry(validEnquiry, { ...website, honeypot: "https://spam.example" }, deps);
    expect(result).toEqual({ status: "accepted", id: null, stored: false, emailed: false });
    expect(rateLimit).not.toHaveBeenCalled();
    expect(repo.insertEnquiry).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it.each([
    ["submitted too fast", NOW - 1_000],
    ["missing", undefined],
    ["not a number", "soon"],
    ["zero", 0],
  ])("rejects website submissions when startedAt is %s", async (_label, startedAt) => {
    const { deps } = makeDeps();
    expect(await submitEnquiry(validEnquiry, { ...website, startedAt }, deps)).toEqual({
      status: "unverified",
    });
    expect(repo.insertEnquiry).not.toHaveBeenCalled();
  });

  it("does not apply the time trap to API submissions", async () => {
    const { deps } = makeDeps();
    expect((await submitEnquiry(validEnquiry, api, deps)).status).toBe("accepted");
    expect(repo.insertEnquiry).toHaveBeenCalledWith(fakeDb, expect.objectContaining({ source: "api" }));
  });

  it("returns rate_limited when the limiter refuses", async () => {
    const { deps, rateLimit } = makeDeps();
    rateLimit.mockResolvedValue({ ok: false });
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({ status: "rate_limited" });
    expect(repo.insertEnquiry).not.toHaveBeenCalled();
  });

  it("fails open (and logs) if the rate limiter itself errors", async () => {
    const { deps, rateLimit, log } = makeDeps();
    rateLimit.mockRejectedValue(new Error("db down"));
    expect((await submitEnquiry(validEnquiry, api, deps)).status).toBe("accepted");
    expect(log.error).toHaveBeenCalledWith(expect.stringContaining("Rate limiter failed"), expect.any(Error));
  });

  it("returns field errors for invalid input", async () => {
    const { deps } = makeDeps();
    const result = await submitEnquiry({ ...validEnquiry, email: "nope", message: "short" }, api, deps);
    expect(result).toEqual({
      status: "invalid",
      fieldErrors: { email: expect.any(String), message: expect.any(String) },
    });
  });

  it("still succeeds by email when storing fails", async () => {
    const { deps, log } = makeDeps();
    repo.insertEnquiry.mockRejectedValue(new Error("insert failed"));
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({
      status: "accepted",
      id: null,
      stored: false,
      emailed: true,
    });
    expect(log.error).toHaveBeenCalledWith(expect.stringContaining("store"), expect.any(Error));
    expect(repo.markEmailDelivered).not.toHaveBeenCalled();
  });

  it("still succeeds by storage when email fails, leaving it marked undelivered", async () => {
    const { deps, sendEmail, log } = makeDeps();
    sendEmail.mockRejectedValue(new Error("resend down"));
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({
      status: "accepted",
      id: stored.id,
      stored: true,
      emailed: false,
    });
    expect(repo.markEmailDelivered).not.toHaveBeenCalled();
    expect(log.error).toHaveBeenCalledWith(expect.stringContaining("email"), expect.any(Error));
  });

  it("works with only a database configured", async () => {
    const { deps } = makeDeps({ sendEmail: null });
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({
      status: "accepted",
      id: stored.id,
      stored: true,
      emailed: false,
    });
  });

  it("works with only email configured", async () => {
    const { deps } = makeDeps({ db: null });
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({
      status: "accepted",
      id: null,
      stored: false,
      emailed: true,
    });
    expect(repo.insertEnquiry).not.toHaveBeenCalled();
  });

  it("never reports success when the enquiry went nowhere", async () => {
    const { deps } = makeDeps({ db: null, sendEmail: null });
    expect(await submitEnquiry(validEnquiry, api, deps)).toEqual({ status: "unavailable" });
  });

  it("ignores a failure to mark email delivery", async () => {
    const { deps } = makeDeps();
    repo.markEmailDelivered.mockRejectedValue(new Error("update failed"));
    expect((await submitEnquiry(validEnquiry, api, deps)).status).toBe("accepted");
  });
});

describe("email domain check", () => {
  it("rejects an email whose domain can't receive mail, before storing or sending", async () => {
    const checkEmailDomain = jest.fn(async () => "no_mail" as const);
    const { deps, sendEmail } = makeDeps({ checkEmailDomain });
    const result = await submitEnquiry({ ...validEnquiry, email: "thandi@gmail.con" }, api, deps);
    expect(checkEmailDomain).toHaveBeenCalledWith("thandi@gmail.con");
    expect(result).toEqual({
      status: "invalid",
      fieldErrors: { email: expect.stringContaining("email domain") },
    });
    expect(repo.insertEnquiry).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it.each(["ok", "unknown"] as const)("accepts the enquiry when the check says %s", async (status) => {
    const { deps } = makeDeps({ checkEmailDomain: async () => status });
    expect((await submitEnquiry(validEnquiry, api, deps)).status).toBe("accepted");
  });
});

describe("hashIp", () => {
  it("is a stable, salted SHA-256 hex digest that hides the IP", () => {
    const hash = hashIp("203.0.113.9");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).toBe(hashIp("203.0.113.9"));
    expect(hash).not.toBe(hashIp("203.0.113.10"));
    expect(hash).not.toContain("203");
  });

  it("changes with the salt", () => {
    const original = hashIp("203.0.113.9");
    process.env.IP_HASH_SALT = "another-salt";
    try {
      expect(hashIp("203.0.113.9")).not.toBe(original);
    } finally {
      process.env.IP_HASH_SALT = "test-salt";
    }
  });
});
