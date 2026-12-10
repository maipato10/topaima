/**
 * SQL data access for enquiries. Every statement is parameterised.
 * Takes the database as an argument so it runs against `pg` in production
 * and PGlite in tests.
 */
import type { Db } from "@/lib/db/types";
import type { Enquiry, EnquiryStatus, NewEnquiry } from "./types";

type EnquiryRow = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  service: string;
  budget: string | null;
  timeline: string | null;
  message: string;
  status: EnquiryStatus;
  source: Enquiry["source"];
  email_delivered: boolean;
  created_at: Date | string;
  updated_at: Date | string;
};

const COLUMNS = `id, name, company, email, phone, service, budget, timeline, message, status, source,
  email_delivered, created_at, updated_at`;

const iso = (value: Date | string) => (value instanceof Date ? value : new Date(value)).toISOString();

export function toEnquiry(row: EnquiryRow): Enquiry {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    service: row.service,
    budget: row.budget,
    timeline: row.timeline,
    message: row.message,
    status: row.status,
    source: row.source,
    emailDelivered: row.email_delivered,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

export async function insertEnquiry(db: Db, input: NewEnquiry): Promise<Enquiry> {
  const { rows } = await db.query<EnquiryRow>(
    `INSERT INTO enquiries (name, company, email, phone, service, budget, timeline, message, source, ip_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING ${COLUMNS}`,
    [
      input.name,
      input.company ?? null,
      input.email,
      input.phone ?? null,
      input.service,
      input.budget ?? null,
      input.timeline ?? null,
      input.message,
      input.source,
      input.ipHash ?? null,
    ],
  );
  return toEnquiry(rows[0]);
}

export async function markEmailDelivered(db: Db, id: string): Promise<void> {
  await db.query(`UPDATE enquiries SET email_delivered = true, updated_at = now() WHERE id = $1`, [id]);
}

export type ListEnquiriesOptions = { status?: EnquiryStatus; limit: number; offset: number };

/** Newest first, with the total match count for pagination (single round trip). */
export async function listEnquiries(
  db: Db,
  { status, limit, offset }: ListEnquiriesOptions,
): Promise<{ items: Enquiry[]; total: number }> {
  const { rows } = await db.query<EnquiryRow & { total: number | string }>(
    `SELECT ${COLUMNS}, count(*) OVER () AS total
       FROM enquiries
      WHERE ($1::text IS NULL OR status = $1::text)
      ORDER BY created_at DESC, id DESC
      LIMIT $2 OFFSET $3`,
    [status ?? null, limit, offset],
  );
  if (rows.length > 0) {
    return { items: rows.map(toEnquiry), total: Number(rows[0].total) };
  }
  // Offset past the end: still report the real total.
  const count = await db.query<{ total: number | string }>(
    `SELECT count(*) AS total FROM enquiries WHERE ($1::text IS NULL OR status = $1::text)`,
    [status ?? null],
  );
  return { items: [], total: Number(count.rows[0]?.total ?? 0) };
}

export async function getEnquiry(db: Db, id: string): Promise<Enquiry | null> {
  const { rows } = await db.query<EnquiryRow>(`SELECT ${COLUMNS} FROM enquiries WHERE id = $1`, [id]);
  return rows[0] ? toEnquiry(rows[0]) : null;
}

export async function updateEnquiryStatus(
  db: Db,
  id: string,
  status: EnquiryStatus,
): Promise<Enquiry | null> {
  const { rows } = await db.query<EnquiryRow>(
    `UPDATE enquiries SET status = $2, updated_at = now() WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, status],
  );
  return rows[0] ? toEnquiry(rows[0]) : null;
}

/** Permanently removes an enquiry (e.g. a POPIA deletion request). */
export async function deleteEnquiry(db: Db, id: string): Promise<boolean> {
  const { rows } = await db.query<{ id: string }>(`DELETE FROM enquiries WHERE id = $1 RETURNING id`, [id]);
  return rows.length > 0;
}

/** Counts per status, for a quick dashboard summary. */
export async function countEnquiriesByStatus(db: Db): Promise<Record<EnquiryStatus, number>> {
  const { rows } = await db.query<{ status: EnquiryStatus; count: number | string }>(
    `SELECT status, count(*) AS count FROM enquiries GROUP BY status`,
  );
  const counts: Record<EnquiryStatus, number> = { new: 0, in_progress: 0, closed: 0 };
  for (const row of rows) counts[row.status] = Number(row.count);
  return counts;
}
