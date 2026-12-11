// Mock backend for NEXT_PUBLIC_API_MOCK=1 (server only). Owner: Arianit.
// Starts from the JSON files in this folder; writes (issue, revoke, status, bulk check)
// change an in-memory copy that lives until the dev server restarts.
// Mock sessions: cookie `ura_session` = "mock:<userId>". Every mock account uses the password below.
export const MOCK_PASSWORD = "demo1234";
import { createHash, randomBytes } from "node:crypto";
import usersJson from "./users.json";
import certsJson from "./certs.json";
import issuersJson from "./issuers.json";
import recordsJson from "./public-records.json";
import checksJson from "./checks.json";
import auditJson from "./audit.json";
import type {
  AuditAction,
  AuditEntry,
  BulkRow,
  CertSummary,
  IssuerSummary,
  Me,
  PublicRecord,
  Role,
  SavedCheck,
  Verdict,
} from "../types";

type MockCert = { orgId: string; summary: CertSummary };
type MockCheck = SavedCheck & { orgId: string };
type MockAudit = AuditEntry & { orgId: string };
type Store = {
  users: Me[];
  certs: MockCert[];
  issuers: IssuerSummary[];
  records: Record<string, PublicRecord>;
  checks: MockCheck[];
  audit: MockAudit[];
  nextBlock: number;
};

const g = globalThis as unknown as { __uraMockStore?: Store };
export function store(): Store {
  if (!g.__uraMockStore) {
    const clone = <T>(v: unknown) => structuredClone(v) as T;
    g.__uraMockStore = {
      users: clone<Me[]>(usersJson),
      certs: clone<MockCert[]>(certsJson),
      issuers: clone<IssuerSummary[]>(issuersJson),
      records: clone<Record<string, PublicRecord>>(recordsJson),
      checks: clone<MockCheck[]>(checksJson),
      audit: clone<MockAudit[]>(auditJson),
      nextBlock: 100,
    };
  }
  return g.__uraMockStore;
}

export const ROLES: Role[] = ["accreditor", "issuer_admin", "issuer_staff", "verifier"];

/** `ura 7k2m 9qxd` → `URA-7K2M-9QXD` (same rule T3 uses on the input field). */
export function normCode(raw: string): string {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return s.length === 11 && s.startsWith("URA") ? `URA-${s.slice(3, 7)}-${s.slice(7)}` : raw.trim().toUpperCase();
}
/** NFD, strip accents, lowercase, collapse spaces (plan §3). */
export const normName = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

export function userById(id: string | undefined): Me | undefined {
  return store().users.find((u) => u.id === id);
}

export function addAudit(user: Me | null, action: AuditAction, target: string, orgId?: string) {
  store().audit.push({
    orgId: orgId ?? user?.orgId ?? "",
    at: new Date().toISOString(),
    actor: user?.email ?? "public",
    action,
    target,
  });
}

const tarHex = () => "urn:tar:eip155.31337:0x" + randomBytes(20).toString("hex");
const canonical = (o: Record<string, unknown>): string =>
  "{" +
  Object.keys(o)
    .sort()
    .map((k) => {
      const v = o[k];
      return JSON.stringify(k) + ":" + (v && typeof v === "object" ? canonical(v as Record<string, unknown>) : JSON.stringify(v));
    })
    .join(",") +
  "}";

function issuerOf(orgId: string): IssuerSummary | undefined {
  const org = store().users.find((u) => u.orgId === orgId);
  return store().issuers.find((i) => i.name === org?.orgName);
}

export function issueCert(user: Me, body: { holderName: string; programme: string; issuedOn: string }): CertSummary {
  const s = store();
  const issuer = issuerOf(user.orgId);
  if (!issuer) throw new Error("user org is not an issuer");
  let code: string;
  do {
    const r = randomBytes(8).toString("hex").toUpperCase().replace(/[^A-Z0-9]/g, "");
    code = `URA-${r.slice(0, 4)}-${r.slice(4, 8)}`;
  } while (s.records[code]);
  const tarId = tarHex();
  const issuerRec = Object.values(s.records).find((r) => r.issuer.name === issuer.name)!.issuer;
  const v1 = {
    "@context": "urn:tar:eip155.31337:0x00000000000000000000000000000000000000a2",
    type: "UraCertificate",
    code,
    issuerId: issuer.issuerId,
    issuerTar: issuer.tarId,
    programme: body.programme.replace(/[^\x20-\x7e]/g, "?"),
    issuedOn: body.issuedOn,
    holderHash: "sha256:" + createHash("sha256").update(randomBytes(16)).digest("hex"),
    pdfSha256: createHash("sha256").update(`mock-pdf|${code}`).digest("hex"),
    status: "active",
    supersedes: 0,
    reason: "",
  };
  s.records[code] = {
    code,
    chainId: 31337,
    rpcUrl: "http://localhost:8545",
    cert: { tarId, versions: [{ n: 1, raw: canonical(v1), blockNumber: s.nextBlock++ }] },
    issuer: structuredClone(issuerRec),
  };
  const summary: CertSummary = {
    code,
    tarId,
    version: 1,
    status: "active",
    holderName: body.holderName,
    programme: body.programme,
    issuedOn: body.issuedOn,
    verifyUrl: `${process.env.NEXT_PUBLIC_VERIFY_BASE || "http://localhost:3000"}/v/${code}`,
    pdfUrl: `/api/certs/${code}/pdf`,
    readBack: true,
    ...(issuer.status !== "accredited"
      ? { warning: `${issuer.name} is ${issuer.status}; verify will say not_accredited_on_day.` }
      : {}),
  };
  s.certs.push({ orgId: user.orgId, summary });
  addAudit(user, "issue", code);
  return summary;
}

export function updateCert(user: Me, cert: MockCert, action: "revoke" | "correct", reason: string): CertSummary {
  const rec = store().records[cert.summary.code];
  const last = JSON.parse(rec.cert.versions.at(-1)!.raw) as Record<string, unknown>;
  const next =
    action === "revoke"
      ? { ...last, status: "revoked", supersedes: rec.cert.versions.length, reason }
      : {
          ...last,
          status: "active",
          supersedes: rec.cert.versions.length,
          reason,
          pdfSha256: createHash("sha256").update(`mock-pdf|${cert.summary.code}|v${rec.cert.versions.length + 1}`).digest("hex"),
        };
  rec.cert.versions.push({ n: rec.cert.versions.length + 1, raw: canonical(next), blockNumber: store().nextBlock++ });
  cert.summary.version = rec.cert.versions.length;
  cert.summary.status = action === "revoke" ? "revoked" : "active";
  addAudit(user, action, cert.summary.code);
  return cert.summary;
}

export function setIssuerStatus(
  user: Me,
  issuer: IssuerSummary,
  body: { status: IssuerSummary["status"]; effectiveFrom: string; accreditationRef: string },
): IssuerSummary {
  const s = store();
  const block = s.nextBlock++;
  for (const rec of Object.values(s.records)) {
    if (rec.issuer.tarId !== issuer.tarId) continue;
    const last = JSON.parse(rec.issuer.versions.at(-1)!.raw) as Record<string, unknown>;
    const next = { ...last, status: body.status, effectiveFrom: body.effectiveFrom, accreditationRef: body.accreditationRef };
    rec.issuer.versions.push({ n: rec.issuer.versions.length + 1, raw: canonical(next), blockNumber: block });
  }
  issuer.status = body.status;
  issuer.version += 1;
  addAudit(user, "status", issuer.issuerId);
  return issuer;
}

/** Rough mock of decideVerdict from the record alone (no chain, no PDF). The real one is T2's. */
export function mockVerdict(rec: PublicRecord | undefined): { verdict: Verdict; reasons: string[] } {
  if (!rec) return { verdict: "forged", reasons: ["not registered"] };
  const latest = JSON.parse(rec.cert.versions.at(-1)!.raw) as { status: string; reason: string };
  if (latest.status === "revoked") return { verdict: "revoked", reasons: [latest.reason] };
  const v1Block = rec.cert.versions[0].blockNumber;
  const onDay = rec.issuer.versions.filter((v) => v.blockNumber <= v1Block).at(-1);
  const statusOnDay = onDay ? (JSON.parse(onDay.raw) as { status: string }).status : "unknown";
  if (statusOnDay !== "accredited")
    return { verdict: "not_accredited_on_day", reasons: [`${rec.issuer.name} was ${statusOnDay} when this was recorded`] };
  if (rec.cert.versions.length > 1) return { verdict: "changed", reasons: [latest.reason] };
  return { verdict: "valid", reasons: [] };
}

/** CSV `code,holder_name` (header optional) → rows. Minimal parser: no quoted commas. */
export function bulkCheck(user: Me, csv: string): SavedCheck {
  const s = store();
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines[0] && /^code\s*,/i.test(lines[0])) lines.shift();
  const rows: BulkRow[] = lines.map((line, i) => {
    const [rawCode = "", ...nameParts] = line.split(",");
    const holderName = nameParts.join(",").trim();
    const code = normCode(rawCode);
    if (!rawCode.trim()) return { row: i + 1, code, holderName, verdict: "error", nameMatch: null, reasons: ["missing code"] };
    const rec = s.records[code];
    const { verdict, reasons } = mockVerdict(rec);
    const cert = s.certs.find((c) => c.summary.code === code);
    const nameMatch = cert ? normName(cert.summary.holderName) === normName(holderName) : null;
    return { row: i + 1, code, holderName, verdict, nameMatch, reasons };
  });
  const check: SavedCheck & { orgId: string } = {
    checkId: "chk-" + String(s.checks.length + 1).padStart(4, "0"),
    orgId: user.orgId,
    createdAt: new Date().toISOString(),
    inputCsv: csv,
    rows,
  };
  s.checks.push(check);
  addAudit(user, "bulk_check", check.checkId);
  return check;
}

/** A small valid one-page PDF, same bytes for the same certificate version (no dates inside). */
export function mockPdf(c: CertSummary): Uint8Array {
  const esc = (t: string) => t.replace(/[^\x20-\x7e]/g, "?").replace(/([\\()])/g, "\\$1");
  const lines = [
    "MOCK CERTIFICATE - not a real record",
    `Holder: ${c.holderName}`,
    `Programme: ${c.programme}`,
    `Issued on: ${c.issuedOn}`,
    `Code: ${c.code}  (version ${c.version}, ${c.status})`,
    `Check: ${c.verifyUrl}`,
  ];
  const stream = "BT /F1 14 Tf 60 760 Td 20 TL " + lines.map((l) => `(${esc(l)}) '`).join(" ") + " ET";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("");
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}
