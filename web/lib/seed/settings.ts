// Tiny key/value table: the seed's resume markers and the profile TAR ids. Created if missing,
// so an existing database (made before this table was in db/init.sql) works too.
import type { Pool } from "pg";

export async function ensureSettings(pool: Pool): Promise<void> {
  await pool.query(`CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL)`);
}

export async function getSetting(pool: Pool, key: string): Promise<string | null> {
  const { rows } = await pool.query(`SELECT value FROM settings WHERE key = $1`, [key]);
  return rows[0]?.value ?? null;
}

export async function setSetting(pool: Pool, key: string, value: string): Promise<void> {
  await pool.query(`INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [key, value]);
}

export const PROFILE_ISSUER_KEY = "profile:issuer";
export const PROFILE_CERT_KEY = "profile:cert";
export const PROFILE_RECEIPT_KEY = "profile:receipt";
