import { connection } from "next/server";
import { ok } from "@/lib/api/responses";
import { getDb, pingDb } from "@/lib/db/client";

/** GET /api/health: liveness plus database connectivity. */
export async function GET() {
  await connection(); // always evaluate at request time

  const db = getDb();
  if (!db) return ok({ status: "ok", database: "not_configured" });

  try {
    const latencyMs = await pingDb(db);
    return ok({ status: "ok", database: "up", latencyMs });
  } catch {
    return Response.json(
      { data: { status: "degraded", database: "down" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
