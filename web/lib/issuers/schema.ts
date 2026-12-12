import type { Pool } from "pg";

const ready = new WeakMap<Pool, Promise<void>>();

export function ensureNuiColumns(pool: Pool): Promise<void> {
  const existing = ready.get(pool);
  if (existing) return existing;
  const migration = pool.query(`ALTER TABLE orgs ADD COLUMN IF NOT EXISTS nui text,
    ADD COLUMN IF NOT EXISTS nui_needs_verification boolean NOT NULL DEFAULT false`)
    .then(() => undefined, (error) => { ready.delete(pool); throw error; });
  ready.set(pool, migration);
  return migration;
}
