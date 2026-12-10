import { contactFormConfig } from "@/config/contact-form";
import { requireAdmin } from "@/lib/api/auth";
import { issuesToFields, listQuerySchema } from "@/lib/api/enquiry-params";
import { getClientIp, readJson } from "@/lib/api/request";
import { apiError, ok, withDatabase } from "@/lib/api/responses";
import { countEnquiriesByStatus, listEnquiries } from "@/lib/enquiries/repository";
import { getEnquiryDeps } from "@/lib/enquiries/deps";
import { submitEnquiry } from "@/lib/enquiries/service";

/**
 * POST /api/enquiries (public)
 * Body: { name, email, service, budget, timeline, message, company?, phone? }
 * 201 → { data: { id, received: true } }
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError(400, "bad_request", "Request body must be a JSON object.");
  }
  const { website, ...fields } = body as Record<string, unknown>;

  const result = await submitEnquiry(
    fields,
    {
      source: "api",
      ip: getClientIp(request.headers),
      honeypot: typeof website === "string" ? website : null,
    },
    getEnquiryDeps(),
  );

  switch (result.status) {
    case "accepted":
      return ok({ id: result.id, received: true }, { status: 201 });
    case "invalid":
      return apiError(400, "validation_failed", "Some fields are invalid.", {
        fields: result.fieldErrors as Record<string, string>,
      });
    case "rate_limited":
      return apiError(429, "rate_limited", "Too many enquiries. Please try again later.", {
        headers: { "Retry-After": String(contactFormConfig.rateLimit.windowMinutes * 60) },
      });
    case "unverified":
      return apiError(400, "unverified", "Submission could not be verified.");
    case "unavailable":
      return apiError(503, "service_unavailable", "Enquiries can't be received right now. Please try later.");
  }
}

/**
 * GET /api/enquiries?status=new&page=1&pageSize=20 (admin)
 * 200 → { data: Enquiry[], meta: { page, pageSize, total, totalPages, counts } }
 */
export async function GET(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  const { db } = getEnquiryDeps();
  if (!db) return apiError(503, "not_configured", "Database is not configured (DATABASE_URL).");

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = listQuerySchema.safeParse(params);
  if (!query.success) {
    return apiError(400, "validation_failed", "Invalid query parameters.", {
      fields: issuesToFields(query.error),
    });
  }
  const { status, page, pageSize } = query.data;

  return withDatabase(async () => {
    // Sequential on purpose: one pooled connection per request.
    const { items, total } = await listEnquiries(db, {
      status,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
    const counts = await countEnquiriesByStatus(db);
    return ok(items, {
      meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)), counts },
    });
  });
}
