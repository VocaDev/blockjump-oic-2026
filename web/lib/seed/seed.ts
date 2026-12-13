// Profiles, issuers and seven demo certificates.
// Every step stores a marker in `settings`, so a rerun does nothing and a half-finished run resumes.
import type { Pool } from "pg";
import type { Me } from "@/lib/api/types";
import { DEMO_ORGS, DEMO_USERS, seedDemoUsers } from "@/lib/auth/demo-users";
import type { Registry } from "@/lib/registry/client";
import { issueCert, issueSeedSuspendedCertificate, setIssuerStatus, updateCert, type Deps } from "@/lib/certs/service";
import { buildIssuerTar } from "@/lib/certs/tar";
import { getOrCreateKey, orgKeyField } from "@/lib/keys";
import { ensureEmailColumns } from "@/lib/issuers/email-schema";
import { ensureSettings, getSetting, PROFILE_CERT_KEY, PROFILE_ISSUER_KEY, setSetting } from "./settings";

export type SeedConfig = { pool: Pool; registry: Registry; verifyBase: string; rpcUrl: string; explorerBase?: string; log?: (s: string) => void };

export type SeededCert = { key: string; code: string; holder: string; expected: string; note: string };
export type SeedResult = { ran: number; skipped: number; certProfileTar: string; issuerProfileTar: string; certs: SeededCert[] };

const ISSUED_AT = "2026-12-12T00:00:00Z"; // fixed: the profile and issuer TARs never carry "now"
const ACC_REF = "DEMO-ACC-2024-17";
const ACCREDITATION = { body: "AKK", reference: ACC_REF, validUntil: "2029-12-31" };

const me = (id: string): Me => {
  const u = DEMO_USERS.find((x) => x.id === id)!;
  return { id: u.id, email: u.email, role: u.role, orgId: u.orgId, orgName: DEMO_ORGS.find((o) => o.id === u.orgId)!.name };
};

// Profile TARs: JSON-LD context with schema.org terms; every record points back at them via "@context".
const issuerProfile = {
  "@context": { schema: "https://schema.org/", name: "schema:name", status: "schema:status", issuerId: "schema:identifier", accreditationRef: "schema:hasCredential" },
  type: "ura-issuer-profile",
  organization_key: { public_key: "not-used-in-poc", issued: ISSUED_AT },
};
const certProfile = {
  "@context": { schema: "https://schema.org/", programme: "schema:educationalCredentialAwarded", issuedOn: "schema:dateCreated", code: "schema:identifier", holderHash: "schema:recipient" },
  type: "ura-certificate-profile",
  organization_key: { public_key: "not-used-in-poc", issued: ISSUED_AT },
};

// Seed day (UTC): no demo certificate or status may be dated in the future.
const TODAY = new Date().toISOString().slice(0, 10);

// `expected` is what the verify page must show for each certificate.
const CERTS = [
  { key: "a-valid-1", user: "u-a-admin", holder: "Arbën Krasniqi", dob: "1999-04-17", programme: "Nursing Assistant (Level 4)", grade: "9.1", issuedOn: "2026-12-12", expected: "valid", note: "issued while verified" },
  { key: "a-revoked", user: "u-a-admin", holder: "Blerta Hoxha", dob: "2001-09-03", programme: "Medical Laboratory Technician (Level 5)", grade: "8.4", issuedOn: "2026-12-12", expected: "revoked", note: "revoked: issued in error", after: { action: "revoke", reason: "issued in error" } },
  { key: "a-corrected", user: "u-a-staff", holder: "Dren Gashi", dob: "1998-01-25", programme: "IT Support Specialist (Level 4)", grade: "8.0", issuedOn: "2026-12-12", expected: "changed", note: "grade corrected (v2, new PDF)", after: { action: "correct", reason: "grade corrected", grade: "8.5" } },
  { key: "b-valid", user: "u-b-admin", holder: "Elira Shala", dob: "2000-06-11", programme: "Practical Electrician (Level 3)", grade: "9.0", issuedOn: "2026-12-12", expected: "valid", note: "issued while verified; issuer suspended today" },
  // ---- ISS-B is suspended here ----
  { key: "b-suspended", user: "u-b-staff", holder: "Fatmir Berisha", dob: "1997-12-02", programme: "Welding Technician (Level 3)", grade: "7.8", issuedOn: TODAY, expected: "not_accredited_on_day", note: "issued while the issuer was suspended" },
  { key: "a-valid-2", user: "u-a-staff", holder: "Gentiana Rexhepi", dob: "2002-03-30", programme: "Pharmacy Assistant (Level 4)", grade: "9.5", issuedOn: "2026-12-12", expected: "valid", note: "issued while verified" },
  { key: "c-valid", user: "u-c-admin", holder: "Liridona Mustafa", dob: "2001-03-09", programme: "Solar PV Installer (Level 3)", grade: "9.2", issuedOn: TODAY, expected: "valid", note: "verified school with no accreditation" },
] as const;

export async function runSeed(cfg: SeedConfig): Promise<SeedResult> {
  const { pool, registry } = cfg;
  const log = cfg.log ?? (() => undefined);
  let ran = 0;
  let skipped = 0;

  /** Run `fn` once; remember its result. */
  async function step(key: string, label: string, fn: () => Promise<string>): Promise<string> {
    const have = await getSetting(pool, `seed:${key}`);
    if (have !== null) { skipped++; return have; }
    const value = await fn();
    await setSetting(pool, `seed:${key}`, value);
    ran++;
    log(`  + ${label}${value ? "  " + value : ""}`);
    return value;
  }

  await ensureSettings(pool);
  const users = await seedDemoUsers(pool);
  if (users.orgs + users.users > 0) log(`  + demo organisations and users  (${users.orgs} orgs, ${users.users} users)`);
  await step("demo-nui", "demo school NUIs", async () => {
    for (const { id, nui } of DEMO_ORGS) {
      if (nui) await pool.query("UPDATE orgs SET nui = $2 WHERE id = $1 AND nui IS NULL", [id, nui]);
    }
    return "";
  });

  // The demo schools start with an email already verified on their own (demo) domain. `.demo` is not a real TLD, so the seed
  // sets it directly; a real school goes through the code flow (lib/issuers/email.ts).
  await step("demo-email", "demo school websites and verified emails", async () => {
    await ensureEmailColumns(pool);
    for (const o of DEMO_ORGS) {
      if ("domain" in o)
        await pool.query(
          "UPDATE orgs SET website = $2, contact_email = $3, email_verified_at = now() WHERE id = $1 AND website IS NULL AND contact_email IS NULL",
          [o.id, `https://${o.domain}`, `registrar@${o.domain}`],
        );
    }
    return "";
  });

  // 1. Profiles
  const issuerProfileTar = await step("profile-issuer", "ISSUER profile TAR", async () => (await registry.post(issuerProfile)).tarId);
  const certProfileTar = await step("profile-cert", "CERTIFICATE profile TAR", async () => (await registry.post(certProfile)).tarId);
  await setSetting(pool, PROFILE_ISSUER_KEY, issuerProfileTar);
  await setSetting(pool, PROFILE_CERT_KEY, certProfileTar);

  // 2. Issuers (version 1, verified, with the school's signing key published)
  for (const { id: orgId, issuerId, name, nui } of DEMO_ORGS) {
    if (!issuerId) continue;
    await step(`issuer-${issuerId}`, `ISSUER TAR ${issuerId} (verified)`, async () => {
      const orgKey = orgKeyField(await getOrCreateKey(pool, orgId), ISSUED_AT);
      const accreditation = issuerId === "ISS-A" ? ACCREDITATION : undefined;
      const w = await registry.post(buildIssuerTar({
        profileTar: issuerProfileTar, issuerId, name, nui, accreditation,
        accreditationRef: accreditation?.reference ?? "", status: "verified",
        effectiveFrom: "2024-09-01", issuedAt: ISSUED_AT, orgKey,
      }));
      await pool.query("UPDATE orgs SET issuer_tar_id = $2 WHERE id = $1", [orgId, w.tarId]);
      return w.tarId;
    });
  }

  const d: Deps = { pool, registry, certProfileTar, issuerProfileTar, verifyBase: cfg.verifyBase, rpcUrl: cfg.rpcUrl, explorerBase: cfg.explorerBase };

  // 3. Certificates; ISS-B is suspended between b-valid and b-suspended
  const out: SeededCert[] = [];
  for (const c of CERTS) {
    if (c.key === "b-suspended")
      await step("suspend-ISS-B", "ISS-B suspended (ISSUER TAR v2)", async () => {
        const s = await setIssuerStatus(d, me("u-acc"), "ISS-B", { status: "suspended", effectiveFrom: TODAY, reason: "Registration suspended" });
        return `v${s.version}`;
      });
    const code = await step(`cert-${c.key}`, `certificate ${c.key}`, async () => {
      const issue = c.key === "b-suspended" ? issueSeedSuspendedCertificate : issueCert;
      const made = await issue(d, me(c.user), { holderName: c.holder, holderDob: c.dob, programme: c.programme, grade: c.grade, issuedOn: c.issuedOn });
      return made.code;
    });
    if ("after" in c)
      await step(`cert-${c.key}-${c.after.action}`, `  ${c.after.action} ${c.key}`, async () => {
        await updateCert(d, me(c.user), code, c.after);
        return "";
      });
    out.push({ key: c.key, code, holder: c.holder, expected: c.expected, note: c.note });
  }
  return { ran, skipped, certProfileTar, issuerProfileTar, certs: out };
}
