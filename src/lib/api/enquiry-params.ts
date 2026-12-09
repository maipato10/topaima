import { z } from "zod";
import { ENQUIRY_STATUSES } from "@/lib/enquiries/types";

export const enquiryIdSchema = z.uuid("Enquiry id must be a UUID.");

export const listQuerySchema = z.object({
  status: z.enum(ENQUIRY_STATUSES, `status must be one of: ${ENQUIRY_STATUSES.join(", ")}.`).optional(),
  page: z.coerce.number().int("page must be a whole number.").min(1, "page must be 1 or more.").default(1),
  pageSize: z.coerce
    .number()
    .int("pageSize must be a whole number.")
    .min(1, "pageSize must be between 1 and 100.")
    .max(100, "pageSize must be between 1 and 100.")
    .default(20),
});

export const updateEnquirySchema = z.object(
  { status: z.enum(ENQUIRY_STATUSES, `status must be one of: ${ENQUIRY_STATUSES.join(", ")}.`) },
  "Request body must be a JSON object.",
);

/** Flattens Zod issues into { field: message } for API error responses. */
export function issuesToFields(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "body";
    fields[key] ??= issue.message;
  }
  return fields;
}
