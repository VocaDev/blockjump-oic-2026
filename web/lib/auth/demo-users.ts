// Synthetic demo organisations and users (same accounts as the mock mode and Flutura's login page).
// Used by the seed (A5) and by the tests. Idempotent. The password is public on purpose: demo data only.
import type { Pool } from "pg";
import type { Role } from "@/lib/api/types";
import { hashPassword } from "./password";

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ORGS = [
  { id: "org-acc", kind: "accreditor", name: "Demo Accreditation Agency", issuerId: null, colour: null },
  { id: "org-a", kind: "issuer", name: "Demo College A", issuerId: "ISS-A", colour: "#1d4ed8" },
  { id: "org-b", kind: "issuer", name: "Demo College B", issuerId: "ISS-B", colour: "#047857" },
  { id: "org-emp", kind: "employer", name: "Demo Employer Ltd", issuerId: null, colour: null },
] as const;

export const DEMO_USERS: { id: string; email: string; role: Role; orgId: string }[] = [
  { id: "u-acc", email: "accreditor@demo.ura", role: "accreditor", orgId: "org-acc" },
  { id: "u-a-admin", email: "admin@college-a.demo", role: "issuer_admin", orgId: "org-a" },
  { id: "u-a-staff", email: "staff@college-a.demo", role: "issuer_staff", orgId: "org-a" },
  { id: "u-b-admin", email: "admin@college-b.demo", role: "issuer_admin", orgId: "org-b" },
  { id: "u-b-staff", email: "staff@college-b.demo", role: "issuer_staff", orgId: "org-b" },
  { id: "u-emp", email: "hr@employer.demo", role: "verifier", orgId: "org-emp" },
];

/** Insert the demo orgs and users if missing. A rerun changes nothing (passwords are not reset). */
export async function seedDemoUsers(pool: Pool): Promise<{ orgs: number; users: number }> {
  let orgs = 0;
  for (const o of DEMO_ORGS) {
    const r = await pool.query(
      `INSERT INTO orgs (id, kind, name, issuer_id, colour) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
      [o.id, o.kind, o.name, o.issuerId, o.colour],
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
