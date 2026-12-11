// Sessions in Postgres. The cookie holds a random token; the table holds only its SHA-256,
// so a database leak does not hand out working sessions.
import { createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import type { Me, Role } from "@/lib/api/types";

export const SESSION_TTL_SECONDS = 12 * 60 * 60;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(pool: Pool, userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await pool.query(
    `INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, now() + make_interval(secs => $3))`,
    [hashToken(token), userId, SESSION_TTL_SECONDS],
  );
  return token;
}

/** The logged-in user for a cookie token, or null (unknown, expired, or user gone). */
export async function userForToken(pool: Pool, token: string | undefined): Promise<Me | null> {
  if (!token || token.length < 20 || token.length > 200) return null;
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.role, o.id AS org_id, o.name AS org_name
       FROM sessions s JOIN users u ON u.id = s.user_id JOIN orgs o ON o.id = u.org_id
      WHERE s.token = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  const r = rows[0];
  return r ? { id: r.id, email: r.email, role: r.role as Role, orgId: r.org_id, orgName: r.org_name } : null;
}

export async function deleteSession(pool: Pool, token: string | undefined): Promise<void> {
  if (token) await pool.query(`DELETE FROM sessions WHERE token = $1`, [hashToken(token)]);
}

/** Housekeeping: drop expired sessions. Cheap enough to call on every login. */
export async function purgeExpiredSessions(pool: Pool): Promise<void> {
  await pool.query(`DELETE FROM sessions WHERE expires_at <= now()`);
}
