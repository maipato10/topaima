/**
 * Consistent JSON envelopes for the REST API.
 *   Success: { "data": … , "meta"?: … }
 *   Error:   { "error": { "code": "…", "message": "…", "fields"?: { … } } }
 */
export type ApiErrorCode =
  | "bad_request"
  | "validation_failed"
  | "unauthorized"
  | "not_found"
  | "rate_limited"
  | "unverified"
  | "service_unavailable"
  | "database_unavailable"
  | "not_configured";

const NO_STORE = { "Cache-Control": "no-store" };

export function ok<T>(data: T, init: { status?: number; meta?: Record<string, unknown> } = {}) {
  return Response.json(init.meta ? { data, meta: init.meta } : { data }, {
    status: init.status ?? 200,
    headers: NO_STORE,
  });
}

export function noContent() {
  return new Response(null, { status: 204, headers: NO_STORE });
}

/**
 * Runs a handler that talks to the database; connection or query failures become
 * a JSON 503 instead of an unhandled 500 with an empty body.
 */
export async function withDatabase(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    console.error("[api] Database operation failed", error);
    return apiError(
      503,
      "database_unavailable",
      "The database is temporarily unavailable. Please retry shortly.",
      {
        headers: { "Retry-After": "30" },
      },
    );
  }
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  extra: { fields?: Record<string, string>; headers?: Record<string, string> } = {},
) {
  return Response.json(
    { error: { code, message, ...(extra.fields ? { fields: extra.fields } : {}) } },
    { status, headers: { ...NO_STORE, ...extra.headers } },
  );
}
