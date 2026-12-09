/**
 * Checks that an email address's domain can actually receive mail, catching
 * typos (gmail.con) and invented domains before an enquiry is accepted.
 *
 * Per RFC 5321: a domain receives mail if it has MX records, or (implicit MX)
 * an A/AAAA record when it has no MX. A "null MX" (RFC 7505, a single MX with
 * an empty exchange) explicitly means it accepts no mail.
 *
 * Fails open: if DNS is slow or erroring, the result is "unknown" and the
 * enquiry is allowed, so a resolver hiccup never loses a genuine lead.
 */
import { resolve4, resolve6, resolveMx } from "node:dns/promises";

export type EmailDomainStatus = "ok" | "no_mail" | "unknown";

export type DnsResolver = {
  resolveMx: (domain: string) => Promise<{ exchange: string; priority: number }[]>;
  resolve4: (domain: string) => Promise<string[]>;
  resolve6: (domain: string) => Promise<string[]>;
};

const systemResolver: DnsResolver = { resolveMx, resolve4, resolve6 };

/** DNS answers meaning "this name or record type does not exist". */
const NOT_FOUND = new Set(["ENOTFOUND", "ENODATA", "NXDOMAIN"]);

const isNotFound = (error: unknown) =>
  NOT_FOUND.has((error as NodeJS.ErrnoException | undefined)?.code ?? "");

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Object.assign(new Error("DNS timeout"), { code: "ETIMEOUT" })), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export async function checkEmailDomain(
  email: string,
  { resolver = systemResolver, timeoutMs = 3000 }: { resolver?: DnsResolver; timeoutMs?: number } = {},
): Promise<EmailDomainStatus> {
  const domain = email.split("@").pop()?.trim().toLowerCase();
  if (!domain || !domain.includes(".")) return "no_mail";

  try {
    const records = await withTimeout(resolver.resolveMx(domain), timeoutMs);
    if (records.length > 0) {
      const nullMx = records.every((record) => record.exchange === "" || record.exchange === ".");
      return nullMx ? "no_mail" : "ok";
    }
  } catch (error) {
    if (!isNotFound(error)) return "unknown";
  }

  // No MX: fall back to an address record (implicit MX).
  const lookups = await Promise.allSettled([
    withTimeout(resolver.resolve4(domain), timeoutMs),
    withTimeout(resolver.resolve6(domain), timeoutMs),
  ]);
  if (lookups.some((result) => result.status === "fulfilled" && result.value.length > 0)) return "ok";
  // Every lookup answered "nothing here" → the domain can't receive mail. Any other failure → unknown.
  const definitelyEmpty = lookups.every(
    (result) => result.status === "fulfilled" || isNotFound(result.reason),
  );
  return definitelyEmpty ? "no_mail" : "unknown";
}

export const EMAIL_DOMAIN_ERROR = "We couldn't find that email domain. Please check it for typos.";
