import "server-only";
import { checkEmailDomain } from "@/lib/contact/email-domain";
import { createDbRateLimiter, createMemoryRateLimiter, type RateLimiter } from "@/lib/contact/rate-limit";
import { isEmailConfigured, sendContactEmail } from "@/lib/contact/send";
import { getDb } from "@/lib/db/client";
import type { EnquiryDeps } from "./service";

const globalForLimiter = globalThis as typeof globalThis & { __topaimaMemoryLimiter?: RateLimiter };

/** Production wiring: Postgres when configured, Resend when configured. */
export function getEnquiryDeps(): EnquiryDeps {
  const db = getDb();
  globalForLimiter.__topaimaMemoryLimiter ??= createMemoryRateLimiter();
  return {
    db,
    rateLimit: db ? createDbRateLimiter(db) : globalForLimiter.__topaimaMemoryLimiter,
    sendEmail: isEmailConfigured() ? sendContactEmail : null,
    checkEmailDomain: (email) => checkEmailDomain(email),
  };
}
