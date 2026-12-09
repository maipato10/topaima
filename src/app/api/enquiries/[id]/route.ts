import { requireAdmin } from "@/lib/api/auth";
import { enquiryIdSchema, issuesToFields, updateEnquirySchema } from "@/lib/api/enquiry-params";
import { readJson } from "@/lib/api/request";
import { apiError, noContent, ok, withDatabase } from "@/lib/api/responses";
import { getDb } from "@/lib/db/client";
import type { Db } from "@/lib/db/types";
import { deleteEnquiry, getEnquiry, updateEnquiryStatus } from "@/lib/enquiries/repository";

type Context = RouteContext<"/api/enquiries/[id]">;

/** Shared guard: admin auth, database availability and a valid UUID. */
async function prepare(
  request: Request,
  context: Context,
): Promise<{ error: Response } | { db: Db; id: string }> {
  const denied = requireAdmin(request);
  if (denied) return { error: denied };

  const db = getDb();
  if (!db) return { error: apiError(503, "not_configured", "Database is not configured (DATABASE_URL).") };

  const { id } = await context.params;
  const parsed = enquiryIdSchema.safeParse(id);
  if (!parsed.success) return { error: apiError(400, "bad_request", "Enquiry id must be a UUID.") };
  return { db, id: parsed.data };
}

const notFound = () => apiError(404, "not_found", "Enquiry not found.");

/** GET /api/enquiries/:id (admin) */
export async function GET(request: Request, context: Context) {
  const ready = await prepare(request, context);
  if ("error" in ready) return ready.error;
  return withDatabase(async () => {
    const enquiry = await getEnquiry(ready.db, ready.id);
    return enquiry ? ok(enquiry) : notFound();
  });
}

/** PATCH /api/enquiries/:id (admin). Body: { status: "new" | "in_progress" | "closed" } */
export async function PATCH(request: Request, context: Context) {
  const ready = await prepare(request, context);
  if ("error" in ready) return ready.error;

  const body = updateEnquirySchema.safeParse(await readJson(request));
  if (!body.success) {
    return apiError(400, "validation_failed", "Invalid request body.", {
      fields: issuesToFields(body.error),
    });
  }
  return withDatabase(async () => {
    const enquiry = await updateEnquiryStatus(ready.db, ready.id, body.data.status);
    return enquiry ? ok(enquiry) : notFound();
  });
}

/** DELETE /api/enquiries/:id (admin). Permanent; use for data-deletion requests. */
export async function DELETE(request: Request, context: Context) {
  const ready = await prepare(request, context);
  if ("error" in ready) return ready.error;
  return withDatabase(async () => ((await deleteEnquiry(ready.db, ready.id)) ? noContent() : notFound()));
}
