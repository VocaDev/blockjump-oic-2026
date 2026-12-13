// Login, demo login and audit for the real (non-mock) API. Pure functions over a Pool, so tests can call them.
import type { Pool } from "pg";
import type { Me, Role } from "@/lib/api/types";
import { burnPasswordCheck, verifyPassword } from "./password";
import { createSession, purgeExpiredSessions } from "./sessions";

export type AuditAction = "login" | "issue" | "revoke" | "correct" | "status" | "bulk_check" | "public_verify";

export async function audit(pool: Pool, userId: string | null, action: AuditAction, target = ""): Promise<void> {
  await pool.query(`INSERT INTO audit_log (user_id, action, target) VALUES ($1, $2, $3)`, [userId, action, target]);
}

async function meOf(pool: Pool, where: string, value: string): Promise<(Me & { passHash: string }) | null> {
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.role, u.pass_hash, o.id AS org_id, o.name AS org_name
       FROM users u JOIN orgs o ON o.id = u.org_id WHERE ${where} ORDER BY u.created_at, u.id LIMIT 1`,
    [value],
  );
  const r = rows[0];
  return r ? { id: r.id, email: r.email, role: r.role as Role, orgId: r.org_id, orgName: r.org_name, passHash: r.pass_hash } : null;
}

const publicMe = ({ passHash: _ignored, ...me }: Me & { passHash: string }): Me => me;

/** Email + password -> session token and user, or null. Same cost and same answer for "no such user" and "wrong password". */
export async function login(pool: Pool, email: string, password: string): Promise<{ token: string; me: Me } | null> {
  const user = await meOf(pool, "u.email = $1", email.trim().toLowerCase());
  if (!user) {
    await burnPasswordCheck(password);
    return null;
  }
  if (!(await verifyPassword(password, user.passHash))) return null;
  await purgeExpiredSessions(pool);
  const token = await createSession(pool, user.id);
  await audit(pool, user.id, "login");
  return { token, me: publicMe(user) };
}

/** DEMO_MODE only: the first user with that role, or the seeded demo account `email` (already allow-listed by the caller). The caller checks DEMO_MODE. */
export async function demoLogin(pool: Pool, role: Role, email?: string): Promise<{ token: string; me: Me } | null> {
  const user = email ? await meOf(pool, "u.email = $1", email) : await meOf(pool, "u.role = $1", role);
  if (user && user.role !== role) return null;
  if (!user) return null;
  const token = await createSession(pool, user.id);
  return { token, me: publicMe(user) };
}
