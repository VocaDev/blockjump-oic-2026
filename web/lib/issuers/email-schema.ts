import type { Pool } from "pg";

const ready = new WeakMap<Pool, Promise<void>>();

/** Same statements as db/migrations/004-school-email.sql, so a database made before 004 catches up on first use. */
export function ensureEmailColumns(pool: Pool): Promise<void> {
  const existing = ready.get(pool);
  if (existing) return existing;
  const migration = pool.query(`ALTER TABLE orgs ADD COLUMN IF NOT EXISTS website text,
    ADD COLUMN IF NOT EXISTS contact_email text,
    ADD COLUMN IF NOT EXISTS email_verified_at timestamptz`)
    .then(() => pool.query(`CREATE TABLE IF NOT EXISTS school_email_codes (
      org_id text PRIMARY KEY REFERENCES orgs (id) ON DELETE CASCADE, state jsonb NOT NULL)`))
    .then(() => undefined, (error) => { ready.delete(pool); throw error; });
  ready.set(pool, migration);
  return migration;
}
