// Synthetic demo organisations and users (same accounts as the mock mode and Flutura's login page).
// Used by the seed (A5) and by the tests. Idempotent. The password is public on purpose: demo data only.
import type { Pool } from "pg";
import type { Role } from "@/lib/api/types";
import { hashPassword } from "./password";
import { ensureNuiColumns } from "@/lib/issuers/schema";

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ORGS = [
  { id: "org-acc", kind: "accreditor", name: "Demo Verifier (AKK)", issuerId: null, colour: null, nui: null },
  { id: "org-a", kind: "issuer", name: "Demo College A", issuerId: "ISS-A", colour: "#1d4ed8", nui: "810000001", domain: "college-a.demo" },
  { id: "org-b", kind: "issuer", name: "Demo College B", issuerId: "ISS-B", colour: "#047857", nui: "810000002", domain: "college-b.demo" },
  { id: "org-c", kind: "issuer", name: "Demo College C", issuerId: "ISS-C", colour: "#6d28d9", nui: "810000003", domain: "college-c.demo" },
  { id: "org-emp", kind: "employer", name: "Demo Employer Ltd", issuerId: null, colour: null, nui: null },
] as const;

export const DEMO_USERS: { id: string; email: string; role: Role; orgId: string }[] = [
  { id: "u-acc", email: "accreditor@demo.ura", role: "accreditor", orgId: "org-acc" },
  { id: "u-a-admin", email: "admin@college-a.demo", role: "issuer_admin", orgId: "org-a" },
  { id: "u-a-staff", email: "staff@college-a.demo", role: "issuer_staff", orgId: "org-a" },
  { id: "u-b-admin", email: "admin@college-b.demo", role: "issuer_admin", orgId: "org-b" },
  { id: "u-b-staff", email: "staff@college-b.demo", role: "issuer_staff", orgId: "org-b" },
  { id: "u-c-admin", email: "admin@college-c.demo", role: "issuer_admin", orgId: "org-c" },
  { id: "u-c-staff", email: "staff@college-c.demo", role: "issuer_staff", orgId: "org-c" },
  { id: "u-emp", email: "hr@employer.demo", role: "verifier", orgId: "org-emp" },
];

/**
 * Which seeded demo account a demo-login button may open: the first user of the role, or the one named in `user`.
 * `user` must be one of the seeded demo accounts above and have that role; any other email is refused (undefined).
 */
export function demoEmailFor(role: Role, user?: unknown): string | null | undefined {
  if (user === undefined || user === null || user === "") return null; // no choice: the first user of the role
  if (typeof user !== "string") return undefined;
  const found = DEMO_USERS.find((u) => u.email === user.toLowerCase() && u.role === role);
  return found ? found.email : undefined;
}

/** Insert the demo orgs and users if missing. A rerun changes nothing (passwords are not reset). */
export async function seedDemoUsers(pool: Pool): Promise<{ orgs: number; users: number }> {
  await ensureNuiColumns(pool);
  let orgs = 0;
  for (const o of DEMO_ORGS) {
    const r = await pool.query(
      `INSERT INTO orgs (id, kind, name, issuer_id, colour, nui) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
      [o.id, o.kind, o.name, o.issuerId, o.colour, o.nui],
    );
    orgs += r.rowCount ?? 0;
  }
  let users = 0;
  const password = process.env.URA_STAFF_PASSWORD || DEMO_PASSWORD;
  if (process.env.RENDER === "true" && (password.length < 16 || password === DEMO_PASSWORD))
    throw new Error("Set URA_STAFF_PASSWORD to a private password of at least 16 characters before seeding on Render");
  const passHash = await hashPassword(password);
  for (const u of DEMO_USERS) {
    const r = await pool.query(
      `INSERT INTO users (id, org_id, email, pass_hash, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
      [u.id, u.orgId, u.email, passHash, u.role],
    );
    users += r.rowCount ?? 0;
  }
  return { orgs, users };
}
