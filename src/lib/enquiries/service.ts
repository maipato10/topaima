/**
 * Enquiry submission: the single path shared by the website contact form
 * (Server Action) and the public REST API (POST /api/enquiries).
 *
 * Order: honeypot → time trap → rate limit → validation → store → email.
 * An enquiry counts as received if it was stored OR emailed; we never report
 * success for something that went nowhere.
 */
import { createHash } from "node:crypto";
import { contactFormConfig } from "@/config/contact-form";
import {
  type ContactFieldErrors,
  type ContactInput,
  contactSchema,
  toFieldErrors,
} from "@/lib/contact/schema";
import { EMAIL_DOMAIN_ERROR, type EmailDomainStatus } from "@/lib/contact/email-domain";
import type { RateLimiter } from "@/lib/contact/rate-limit";
import type { Db } from "@/lib/db/types";
import { insertEnquiry, markEmailDelivered } from "./repository";
import type { EnquirySource } from "./types";

export type EnquiryDeps = {
  db: Db | null;
  rateLimit: RateLimiter;
  sendEmail: ((input: ContactInput) => Promise<void>) | null;
  /** Checks the email's domain can receive mail; omitted → skipped. */
  checkEmailDomain?: (email: string) => Promise<EmailDomainStatus>;
  now?: () => number;
  log?: Pick<Console, "error" | "warn">;
};

export type SubmitMeta = {
  source: EnquirySource;
  ip: string;
  /** Honeypot field value; must be empty. */
  honeypot?: string | null;
  /** Epoch ms when the form became interactive (website only). */
  startedAt?: string | number | null;
};

export type SubmitResult =
  | { status: "accepted"; id: string | null; stored: boolean; emailed: boolean }
  | { status: "invalid"; fieldErrors: ContactFieldErrors }
  | { status: "unverified" }
  | { status: "rate_limited" }
  | { status: "unavailable" };

export function hashIp(ip: string) {
  const salt = process.env.IP_HASH_SALT ?? "topaima";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function submitEnquiry(
  raw: unknown,
  meta: SubmitMeta,
  deps: EnquiryDeps,
): Promise<SubmitResult> {
  const now = deps.now ?? Date.now;
  const log = deps.log ?? console;

  // 1. Honeypot: bots get a convincing "accepted" and nothing is stored or sent.
  if (meta.honeypot) return { status: "accepted", id: null, stored: false, emailed: false };

  // 2. Time trap (website form only).
  if (meta.source === "website") {
    const startedAt = Number(meta.startedAt);
    const elapsed = (now() - startedAt) / 1000;
    if (!Number.isFinite(startedAt) || startedAt <= 0 || elapsed < contactFormConfig.minSecondsToSubmit) {
      return { status: "unverified" };
    }
  }

  // 3. Rate limit per hashed client IP.
  const ipHash = hashIp(meta.ip);
  const { max, windowMinutes } = contactFormConfig.rateLimit;
  try {
    if (!(await deps.rateLimit(`enquiry:${ipHash}`, max, windowMinutes * 60_000)).ok) {
      return { status: "rate_limited" };
    }
  } catch (error) {
    // Don't turn real visitors away because the limiter's store is down.
    log.error("[enquiries] Rate limiter failed; allowing request", error);
  }

  // 4. Validate.
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return { status: "invalid", fieldErrors: toFieldErrors(parsed.error) };
  const input = parsed.data;

  // 4b. Reject addresses whose domain can't receive mail (typos, invented domains).
  //     "unknown" (DNS trouble) is allowed so real enquiries are never lost.
  if (deps.checkEmailDomain && (await deps.checkEmailDomain(input.email)) === "no_mail") {
    return { status: "invalid", fieldErrors: { email: EMAIL_DOMAIN_ERROR } };
  }

  // 5. Store.
  let id: string | null = null;
  if (deps.db) {
    try {
      id = (await insertEnquiry(deps.db, { ...input, source: meta.source, ipHash })).id;
    } catch (error) {
      log.error("[enquiries] Failed to store enquiry", error);
    }
  }

  // 6. Email.
  let emailed = false;
  if (deps.sendEmail) {
    try {
      await deps.sendEmail(input);
      emailed = true;
      if (id && deps.db) await markEmailDelivered(deps.db, id).catch(() => {});
    } catch (error) {
      log.error("[enquiries] Failed to email enquiry", error);
    }
  }

  if (!id && !emailed) return { status: "unavailable" };
  return { status: "accepted", id, stored: Boolean(id), emailed };
}
