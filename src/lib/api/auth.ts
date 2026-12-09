import { createHash, timingSafeEqual } from "node:crypto";
import { apiError } from "./responses";

const MIN_TOKEN_LENGTH = 32;

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Admin authentication for the management endpoints.
 * Expects `Authorization: Bearer <ADMIN_API_TOKEN>`; compared in constant time.
 * Returns an error Response to send back, or `null` when the caller is allowed.
 */
export function requireAdmin(request: Request): Response | null {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token || token.length < MIN_TOKEN_LENGTH) {
    return apiError(
      503,
      "not_configured",
      `Admin API is disabled. Set ADMIN_API_TOKEN (at least ${MIN_TOKEN_LENGTH} characters).`,
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const [scheme, provided] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !provided || !timingSafeEqual(digest(provided), digest(token))) {
    return apiError(401, "unauthorized", "A valid bearer token is required.", {
      headers: { "WWW-Authenticate": 'Bearer realm="topaima-admin"' },
    });
  }
  return null;
}
