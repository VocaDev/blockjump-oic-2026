#!/usr/bin/env node
// Writes web/lib/api/mock/*.json: synthetic demo data in the §2.1 shapes, with
// TAR bytes built as in docs/PLAN-MVP.md §3 (canonical JSON, ASCII only).
// Mock TAR ids, block numbers and hashes are made up: nothing here is on a chain.
// Rerun after changing the data below:  node scripts/gen-mocks.mjs
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "web", "lib", "api", "mock");
const VERIFY_BASE = "http://localhost:3000";
const CHAIN_ID = 31337;
const RPC_URL = "http://localhost:8545";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
/** Canonical JSON: keys sorted recursively, no whitespace; throws on non-ASCII or floats. */
function canonical(v) {
  if (v === null || typeof v === "boolean") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isInteger(v)) throw new Error("no floats in TARs: " + v);
    return String(v);
  }
  if (typeof v === "string") {
    if (!/^[\x20-\x7e]*$/.test(v)) throw new Error("ASCII only in TARs: " + v);
    return JSON.stringify(v);
  }
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
}
const norm = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const tar = (n) => `urn:tar:eip155.${CHAIN_ID}:0x${n.toString(16).padStart(40, "0")}`;

const P_ISSUER = tar(0xa1);
const P_CERT = tar(0xa2);

// ---------- orgs and users ----------
const orgs = [
  { id: "org-acc", kind: "accreditor", name: "Demo Verifier (AKK)" },
  { id: "org-a", kind: "issuer", name: "Demo College A", issuerId: "ISS-A", issuerTarId: tar(0xb1), nui: "810000001", colour: "#1d4ed8" },
  { id: "org-b", kind: "issuer", name: "Demo College B", issuerId: "ISS-B", issuerTarId: tar(0xb2), nui: "810000002", colour: "#047857" },
  { id: "org-c", kind: "issuer", name: "Demo College C", issuerId: "ISS-C", issuerTarId: tar(0xb3), nui: "810000003", colour: "#6d28d9" },
  { id: "org-emp", kind: "employer", name: "Demo Employer Ltd" },
];
const orgName = (id) => orgs.find((o) => o.id === id).name;
const users = [
  // Same accounts as Flutura's mock login (web/README-flutura.md); password demo1234.
  { id: "u-acc", email: "accreditor@demo.ura", role: "accreditor", orgId: "org-acc" },
  { id: "u-a-admin", email: "admin@college-a.demo", role: "issuer_admin", orgId: "org-a" },
  { id: "u-a-staff", email: "staff@college-a.demo", role: "issuer_staff", orgId: "org-a" },
  { id: "u-b-admin", email: "admin@college-b.demo", role: "issuer_admin", orgId: "org-b" },
  { id: "u-b-staff", email: "staff@college-b.demo", role: "issuer_staff", orgId: "org-b" },
  { id: "u-c-admin", email: "admin@college-c.demo", role: "issuer_admin", orgId: "org-c" },
  { id: "u-c-staff", email: "staff@college-c.demo", role: "issuer_staff", orgId: "org-c" },
  { id: "u-emp", email: "hr@employer.demo", role: "verifier", orgId: "org-emp" },
].map((u) => ({ ...u, orgName: orgName(u.orgId) }));

// ---------- issuers (ISSUER TAR versions) ----------
const accreditation = { body: "AKK", reference: "DEMO-ACC-2024-17", validUntil: "2029-12-31" };
const issuerBase = (org, badge) => ({
  "@context": P_ISSUER,
  type: "UraIssuer",
  issuerId: org.issuerId,
  name: org.name,
  nui: org.nui,
  accreditationRef: badge?.reference ?? "",
  ...(badge ? { accreditation: badge } : {}),
  status: "verified",
  effectiveFrom: "2024-09-01",
  organization_key: { public_key: "not-used-in-poc", issued: "2026-12-12T00:00:00Z" },
  keyVersion: 1,
});
const orgA = orgs[1];
const orgB = orgs[2];
const orgC = orgs[3];
const issuerVersions = {
  "ISS-A": [{ obj: issuerBase(orgA, accreditation), block: 12 }],
  "ISS-B": [
    { obj: issuerBase(orgB), block: 13 },
    {
      obj: { ...issuerBase(orgB), status: "suspended", effectiveFrom: "2026-12-12", reason: "Registration suspended" },
      block: 40,
    },
  ],
  "ISS-C": [{ obj: issuerBase(orgC), block: 14 }],
};
const issuers = [orgA, orgB, orgC].map((o) => {
  const vs = issuerVersions[o.issuerId];
  const latest = vs.at(-1).obj;
  return { issuerId: o.issuerId, tarId: o.issuerTarId, name: o.name, orgId: o.id, nui: o.nui, status: latest.status, version: vs.length, accreditation: latest.accreditation,
    // demo schools start with a verified email on their own (demo) domain; the real flow is in lib/issuers/email.ts
    website: `https://${o.id.replace("org-", "college-")}.demo`, contactEmail: `registrar@${o.id.replace("org-", "college-")}.demo`, emailVerified: true, emailDomain: `${o.id.replace("org-", "college-")}.demo` };
});

// ---------- certificates (CERT TAR versions) ----------
// [code, org, holder, dob, programme, grade, issuedOn, blocks, kind]
const certRows = [
  ["URA-7K2M-9QXD", orgA, "Arta K.", "2001-04-17", "Nursing Assistant (Level 4)", "9", "2026-12-12", [20], "active"],
  ["URA-2NHS-7CUG", orgA, "Erion S.", "1999-11-02", "Graphic Design Basics", "8", "2026-12-12", [21], "active"],
  ["URA-3F8P-2LWA", orgA, "Besnik D.", "2000-01-23", "Web Development Bootcamp", "7", "2026-12-12", [22, 30], "revoked"],
  ["URA-9TQR-5HNC", orgA, "Drita M.", "2002-06-09", "Accounting Basics", "8", "2026-12-12", [23, 31], "corrected"],
  ["URA-4JXV-8MZE", orgB, "Leart H.", "1998-03-30", "Electrician (Level 3)", "9", "2026-12-12", [24], "active"],
  ["URA-6WDK-1RBY", orgB, "Vjosa R.", "2001-08-14", "Electrician (Level 3)", "8", "2026-12-12", [41], "active"],
  ["URA-8MTC-5QJF", orgC, "Liridona Mustafa", "2001-03-09", "Solar PV Installer (Level 3)", "9.2", "2026-12-12", [25], "active"],
];

const certs = [];
const publicRecords = {};
let saltN = 1;
for (const [code, org, holder, dob, programme, grade, issuedOn, blocks, kind] of certRows) {
  const salt = sha256("demo-salt-" + saltN++).slice(0, 32);
  const holderHash = "sha256:" + sha256(`${salt}|${norm(holder)}|${dob}`);
  const tarId = tar(0xc0 + certs.length);
  const v1 = {
    "@context": P_CERT,
    type: "UraCertificate",
    code,
    issuerId: org.issuerId,
    issuerTar: org.issuerTarId,
    programme,
    issuedOn,
    holderHash,
    pdfSha256: sha256(`mock-pdf|${code}|${grade}|v1`),
    status: "active",
    supersedes: 0,
    reason: "",
  };
  const versions = [v1];
  if (kind === "revoked") versions.push({ ...v1, status: "revoked", supersedes: 1, reason: "issued in error" });
  if (kind === "corrected")
    versions.push({ ...v1, pdfSha256: sha256(`mock-pdf|${code}|9|v2`), supersedes: 1, reason: "grade corrected" });

  const latest = versions.at(-1);
  certs.push({
    orgId: org.id,
    summary: {
      code,
      tarId,
      version: versions.length,
      status: latest.status,
      holderName: holder,
      programme,
      issuedOn,
      verifyUrl: `${VERIFY_BASE}/v/${code}`,
      pdfUrl: `/api/certs/${code}/pdf`,
      readBack: true,
    },
  });
  const iv = issuerVersions[org.issuerId];
  publicRecords[code] = {
    code,
    chainId: CHAIN_ID,
    rpcUrl: RPC_URL,
    cert: { tarId, versions: versions.map((o, i) => ({ n: i + 1, raw: canonical(o), blockNumber: blocks[i] })) },
    issuer: {
      tarId: org.issuerTarId,
      name: org.name,
      versions: iv.map((v, i) => ({ n: i + 1, raw: canonical(v.obj), blockNumber: v.block })),
    },
  };
}

// ---------- bulk checks and audit ----------
const sampleCsv = [
  "code,holder_name",
  "URA-7K2M-9QXD,Arta K.",
  "ura 3f8p 2lwa,Besnik D.",
  "URA-9TQR-5HNC,Drita Morina",
  "URA-6WDK-1RBY,Vjosa R.",
  "URA-ZZZZ-0000,Nobody",
].join("\n");
const sampleRows = [
  { row: 1, code: "URA-7K2M-9QXD", holderName: "Arta K.", verdict: "valid", nameMatch: true, reasons: [] },
  { row: 2, code: "URA-3F8P-2LWA", holderName: "Besnik D.", verdict: "revoked", nameMatch: true, reasons: ["issued in error"] },
  { row: 3, code: "URA-9TQR-5HNC", holderName: "Drita Morina", verdict: "changed", nameMatch: false, reasons: ["grade corrected"] },
  { row: 4, code: "URA-6WDK-1RBY", holderName: "Vjosa R.", verdict: "not_accredited_on_day", nameMatch: true, reasons: ["School was suspended when this was recorded"] },
  { row: 5, code: "URA-ZZZZ-0000", holderName: "Nobody", verdict: "forged", nameMatch: null, reasons: ["not registered"] },
];
const checks = [
  { checkId: "chk-0001", orgId: "org-emp", createdAt: "2026-12-12T18:30:00Z", inputCsv: sampleCsv, rows: sampleRows },
];
const audit = [
  { orgId: "org-a", at: "2026-12-12T09:05:00Z", actor: "admin@college-a.demo", action: "login", target: "" },
  { orgId: "org-a", at: "2026-12-12T09:10:00Z", actor: "staff@college-a.demo", action: "issue", target: "URA-7K2M-9QXD" },
  { orgId: "org-a", at: "2026-12-12T09:40:00Z", actor: "admin@college-a.demo", action: "revoke", target: "URA-3F8P-2LWA" },
  { orgId: "org-a", at: "2026-12-12T09:45:00Z", actor: "admin@college-a.demo", action: "correct", target: "URA-9TQR-5HNC" },
  { orgId: "org-a", at: "2026-12-12T10:00:00Z", actor: "public", action: "public_verify", target: "URA-7K2M-9QXD" },
  { orgId: "org-emp", at: "2026-12-12T18:29:00Z", actor: "hr@employer.demo", action: "login", target: "" },
  { orgId: "org-emp", at: "2026-12-12T18:30:00Z", actor: "hr@employer.demo", action: "bulk_check", target: "chk-0001" },
];

// ---------- write ----------
mkdirSync(OUT, { recursive: true });
const write = (name, data) => writeFileSync(join(OUT, name), JSON.stringify(data, null, 2) + "\n");
write("users.json", users);
write("certs.json", certs);
write("issuers.json", issuers);
write("public-records.json", publicRecords);
write("checks.json", checks);
write("audit.json", audit);
console.log("wrote", OUT, ":", ["users", "certs", "issuers", "public-records", "checks", "audit"].join(", "));
