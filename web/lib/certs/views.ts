// "Checked by employers": a counter per certificate, kept where /api/public/records/:code is served.
// Counts only: no IP, no user agent, no name of the checker. The school's own staff are not counted.
import type { Pool } from "pg";

type Q = Pick<Pool, "query">;

let ready: Promise<unknown> | undefined;
/** Idempotent: older databases get the two columns the first time they are needed (same as db/migrations/002-check-counts.sql). */
export function ensureViewColumns(pool: Q): Promise<unknown> {
  ready ??= pool
    .query(`ALTER TABLE certificates ADD COLUMN IF NOT EXISTS checked_count integer NOT NULL DEFAULT 0,
                                     ADD COLUMN IF NOT EXISTS last_checked_at timestamptz`)
    .catch((e) => { ready = undefined; throw e; });
  return ready;
}

/** The one rule: a view by someone from the certificate's own school does not count. */
export const countsAsCheck = (viewerOrgId: string | null | undefined, ownerOrgId: string): boolean => viewerOrgId !== ownerOrgId;

/** +1 on a public view, in one statement, skipping the owning school's staff. Never throws: a counter must not break a check. */
export async function countPublicView(pool: Q, code: string, viewerOrgId: string | null): Promise<void> {
  try {
    await ensureViewColumns(pool);
    await pool.query(
      `UPDATE certificates SET checked_count = checked_count + 1, last_checked_at = now()
       WHERE code = $1 AND ($2::text IS NULL OR org_id <> $2)`,
      [code, viewerOrgId],
    );
  } catch (e) {
    console.error("could not count a public check", e instanceof Error ? e.message : e);
  }
}
