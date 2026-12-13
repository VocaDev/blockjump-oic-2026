// Mock backend for NEXT_PUBLIC_API_MOCK=1 (server only). Owner: Arianit.
// Starts from the JSON files in this folder; writes (issue, revoke, status, bulk check)
// change an in-memory copy that lives until the dev server restarts.
// Mock sessions: cookie `ura_session` = "mock:<userId>". Every mock account uses the password below.
export const MOCK_PASSWORD = "demo1234";
import { createHash, randomBytes } from "node:crypto";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import type { PdfTemplate } from "@/lib/templates/layout";
import type { IssueCertBody } from "../types";
import { hasExpired } from "@/lib/certs/dates";
import { applyIssuerChange, requireVerifiedSchool, type IssuerChange } from "@/lib/issuers/change";
import { isNui, isVerified, readAccreditation } from "@/lib/issuers/details";
import { DOMAIN_TAKEN, checkCode, domainTaken, emailDomainOf, issueCode, validateSchoolEmail, type CodeState } from "@/lib/issuers/email";
import { HttpError } from "../errors";
import usersJson from "./users.json";
import certsJson from "./certs.json";
import issuersJson from "./issuers.json";
import recordsJson from "./public-records.json";
import checksJson from "./checks.json";
import auditJson from "./audit.json";
import { dataRows } from "@/lib/checks/csv";
import { inputCsv, inputProblem } from "@/lib/checks/input";
import { CODE_PREFIX, normCode as normalizeReference } from "@/lib/verify/code";
import type { Note } from "@/lib/verify/types";
import type {
  AuditAction,
  AuditEntry,
  BulkRow,
  CheckInput,
  CertSummary,
  IssuerSummary,
  Me,
  PublicRecord,
  Role,
  SavedCheck,
  Verdict,
  VersionBytes,
} from "../types";

type MockCert = { orgId: string; summary: CertSummary; template?: PdfTemplate; grade?: string; pdf?: Uint8Array };
type MockCheck = SavedCheck & { orgId: string };
type MockAudit = AuditEntry & { orgId: string };
type Store = {
  users: Me[];
  certs: MockCert[];
  issuers: IssuerSummary[];
  issuerVersions: Record<string, VersionBytes[]>;
  records: Record<string, PublicRecord>;
  checks: MockCheck[];
  audit: MockAudit[];
  nextBlock: number;
  /** open email codes by org id (hash only, as in the real service) */
  emailCodes: Record<string, CodeState>;
  /** "sent" mails, for tests only: the real service has no such thing */
  outbox: { to: string; code: string }[];
};

const g = globalThis as unknown as { __uraMockStore?: Store };
export function store(): Store {
  if (!g.__uraMockStore) {
    const clone = <T>(v: unknown) => structuredClone(v) as T;
    const records = clone<Record<string, PublicRecord>>(recordsJson);
    const issuerVersions: Store["issuerVersions"] = {};
    for (const { issuer } of Object.values(records)) {
      if (issuer.versions.length > (issuerVersions[issuer.tarId]?.length ?? 0))
        issuerVersions[issuer.tarId] = issuer.versions;
    }
    for (const { issuer } of Object.values(records)) issuer.versions = issuerVersions[issuer.tarId];
    g.__uraMockStore = {
      users: clone<Me[]>(usersJson),
      certs: clone<MockCert[]>(certsJson),
      issuers: clone<IssuerSummary[]>(issuersJson),
      issuerVersions,
      records,
      checks: clone<MockCheck[]>(checksJson),
      audit: clone<MockAudit[]>(auditJson),
      nextBlock: 100,
      emailCodes: {},
      outbox: [],
    };
  }
  return g.__uraMockStore;
}

export const ROLES: Role[] = ["accreditor", "issuer_admin", "issuer_staff", "verifier"];

/** `dpm 7k2m 9qxd` → `DPM-7K2M-9QXD`; the older URA- codes keep their prefix (same rule T3 uses on the input field). */
export function normCode(raw: string): string {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^(DPM|URA)([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(s);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : raw.trim().toUpperCase();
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

export function issuerOf(orgId: string): IssuerSummary | undefined {
  return store().issuers.find((i) => i.orgId === orgId);
}

/** The school's own profile, with whether this server can send mail. MOCK_MAIL_OFF=1 (server env) shows the hosted demo's no-mail note. */
export function ownIssuerProfile(orgId: string): IssuerSummary | undefined {
  const issuer = issuerOf(orgId);
  return issuer && { ...issuer, mailConfigured: process.env.MOCK_MAIL_OFF !== "1" };
}

/** The address itself is the school's own: everyone else gets the domain once it is verified. */
const withoutAddress = ({ contactEmail: _address, ...rest }: IssuerSummary): IssuerSummary => rest;

export function listIssuers(user: Me): IssuerSummary[] {
  const { issuers, issuerVersions } = store();
  return issuers.map((issuer) => {
    if (issuer.orgId === user.orgId) return issuer;
    if (user.role === "accreditor") return withoutAddress(issuer);
    const latest = issuerVersions[issuer.tarId]?.at(-1);
    const nui: unknown = latest && JSON.parse(latest.raw).nui;
    return { ...withoutAddress(issuer), nui: isNui(nui) ? nui : null };
  });
}

export function updateIssuerNui(user: Me, nui: string): IssuerSummary {
  const issuer = issuerOf(user.orgId);
  if (!issuer) throw new HttpError(403, "forbidden", "Your organisation is not an issuer.");
  if (issuer.nui !== nui && isVerified(issuer.status)) issuer.status = "pending";
  issuer.nui = nui;
  return issuer;
}

/** Mock of the real flow, same rules (lib/issuers/email.ts). The "mail" lands in store().outbox, nothing is sent. */
export function sendSchoolEmailCode(user: Me, b: { website?: unknown; email?: unknown }): IssuerSummary {
  const v = validateSchoolEmail(b.website, b.email);
  const issuer = issuerOf(user.orgId);
  if (!issuer) throw new HttpError(403, "forbidden", "Your organisation is not an issuer.");
  const s = store();
  if (issuer.emailVerified && issuer.website === v.website && issuer.contactEmail === v.email) return issuer;
  if (domainTaken(v.domain, s.issuers.filter((i) => i.orgId !== user.orgId && i.emailVerified).map((i) => i.contactEmail))) throw new HttpError(409, ...DOMAIN_TAKEN);
  const { code, state } = issueCode(s.emailCodes[user.orgId] ?? null, v.email);
  s.outbox.push({ to: v.email, code });
  console.log(`[mock mail] code sent to ${v.email} (mock mode: code ${code})`);
  s.emailCodes[user.orgId] = state;
  Object.assign(issuer, { website: v.website, contactEmail: v.email, emailVerified: false, emailDomain: null });
  return issuer;
}

export function confirmSchoolEmail(user: Me, code: unknown): IssuerSummary {
  const issuer = issuerOf(user.orgId);
  if (!issuer) throw new HttpError(403, "forbidden", "Your organisation is not an issuer.");
  if (!issuer.contactEmail) throw new HttpError(400, "no_code", "Ask for a code first.");
  if (issuer.emailVerified) return issuer;
  const s = store();
  const r = checkCode(s.emailCodes[user.orgId] ?? null, issuer.contactEmail, code);
  if (r.state) s.emailCodes[user.orgId] = r.state;
  if (!r.ok) throw r.error;
  Object.assign(issuer, { emailVerified: true, emailDomain: emailDomainOf(issuer.contactEmail) });
  return issuer;
}

export async function issueCert(user: Me, body: IssueCertBody, template?: PdfTemplate | null): Promise<CertSummary> {
  const s = store();
  const issuer = issuerOf(user.orgId);
  if (!issuer) throw new HttpError(403, "forbidden", "Your organisation is not an issuer.");
  requireVerifiedSchool(issuer.status);
  let code: string;
  do {
    const r = randomBytes(8).toString("hex").toUpperCase().replace(/[^A-Z0-9]/g, "");
    code = `${CODE_PREFIX}-${r.slice(0, 4)}-${r.slice(4, 8)}`;
  } while (s.records[code]);
  const tarId = tarHex();
  const verifyUrl = `${process.env.NEXT_PUBLIC_VERIFY_BASE || "http://localhost:3000"}/v/${code}`;
  const pdf = await renderCertificatePdf({ ...body, code, issuerName: user.orgName, verifyUrl }, template);
  requireVerifiedSchool(issuer.status);
  const v1 = {
    "@context": "urn:tar:eip155.31337:0x00000000000000000000000000000000000000a2",
    type: "UraCertificate",
    code,
    issuerId: issuer.issuerId,
    issuerTar: issuer.tarId,
    programme: body.programme.replace(/[^\x20-\x7e]/g, "?"),
    issuedOn: body.issuedOn,
    ...(body.expiresOn ? { expiresOn: body.expiresOn } : {}),
    holderHash: "sha256:" + createHash("sha256").update(randomBytes(16)).digest("hex"),
    pdfSha256: createHash("sha256").update(pdf).digest("hex"),
    status: "active",
    supersedes: 0,
    reason: "",
  };
  s.records[code] = {
    code,
    chainId: 31337,
    rpcUrl: "http://localhost:8545",
    cert: { tarId, versions: [{ n: 1, raw: canonical(v1), blockNumber: s.nextBlock++ }] },
    issuer: { tarId: issuer.tarId, name: issuer.name, versions: s.issuerVersions[issuer.tarId] },
  };
  const summary: CertSummary = {
    code,
    tarId,
    version: 1,
    status: "active",
    holderName: body.holderName,
    programme: body.programme,
    issuedOn: body.issuedOn,
    ...(body.expiresOn ? { expiresOn: body.expiresOn } : {}),
    verifyUrl,
    pdfUrl: `/api/certs/${code}/pdf`,
    readBack: true,
  };
  s.certs.push({ orgId: user.orgId, summary, template: template ?? undefined, grade: body.grade, pdf });
  addAudit(user, "issue", code);
  return summary;
}

export async function updateCert(user: Me, cert: MockCert, action: "revoke" | "correct", reason: string, grade?: string): Promise<CertSummary> {
  const issuer = issuerOf(user.orgId);
  if (action === "correct") requireVerifiedSchool(issuer?.status);
  if (cert.summary.status === "revoked") throw new HttpError(409, "already_revoked", `${cert.summary.code} is already revoked`);
  const rec = store().records[cert.summary.code];
  const last = JSON.parse(rec.cert.versions.at(-1)!.raw) as Record<string, unknown>;
  const next: Record<string, unknown> = { ...last, status: action === "revoke" ? "revoked" : "active", supersedes: rec.cert.versions.length, reason };
  if (action === "correct") {
    const newGrade = grade ?? cert.grade ?? "";
    const pdf = await renderCertificatePdf({ ...cert.summary, grade: newGrade, issuerName: user.orgName }, cert.template);
    requireVerifiedSchool(issuer?.status);
    cert.pdf = pdf;
    cert.grade = newGrade;
    next.pdfSha256 = createHash("sha256").update(pdf).digest("hex");
  }
  rec.cert.versions.push({ n: rec.cert.versions.length + 1, raw: canonical(next), blockNumber: store().nextBlock++ });
  cert.summary.version = rec.cert.versions.length;
  cert.summary.status = action === "revoke" ? "revoked" : "active";
  addAudit(user, action, cert.summary.code);
  return cert.summary;
}

export function changeIssuer(user: Me, issuerId: string, change: IssuerChange): IssuerSummary {
  const s = store();
  const issuer = s.issuers.find((i) => i.issuerId === issuerId);
  if (!issuer) throw new HttpError(404, "not_found", `No issuer ${issuerId}`);
  const versions = s.issuerVersions[issuer.tarId];
  const previous = JSON.parse(versions.at(-1)!.raw) as Record<string, unknown>;
  const next = applyIssuerChange(previous, issuer.nui, change, Boolean(issuer.emailVerified));
  versions.push({ n: versions.length + 1, raw: canonical(next), blockNumber: s.nextBlock++ });
  if ("status" in change) issuer.status = next.status as IssuerSummary["status"];
  issuer.accreditation = readAccreditation(next.accreditation);
  issuer.version = versions.length;
  addAudit(user, "status", issuer.issuerId);
  return withoutAddress(issuer);
}

/** Rough mock of decideVerdict from the record alone (no chain, no PDF). The real one is T2's. */
export function mockVerdict(rec: PublicRecord | undefined): { verdict: Verdict; reasons: string[] } {
  if (!rec) return { verdict: "forged", reasons: ["not registered"] };
  const latest = JSON.parse(rec.cert.versions.at(-1)!.raw) as { status: string; reason: string; expiresOn?: string };
  if (latest.status === "revoked") return { verdict: "revoked", reasons: [latest.reason] };
  const v1Block = rec.cert.versions[0].blockNumber;
  const onDay = rec.issuer.versions.filter((v) => v.blockNumber <= v1Block).at(-1);
  const statusOnDay = onDay ? (JSON.parse(onDay.raw) as { status: string }).status : "unknown";
  if (!isVerified(statusOnDay))
    return { verdict: "not_accredited_on_day", reasons: ["School was suspended when this was recorded"] };
  if (latest.expiresOn && hasExpired(latest.expiresOn))
    return { verdict: "expired", reasons: [`Last valid day: ${latest.expiresOn} (UTC)`] };
  if (rec.cert.versions.length > 1) return { verdict: "changed", reasons: [latest.reason] };
  return { verdict: "valid", reasons: [] };
}

/** The same verdict reasons as translatable notes (the mock records carry no block time: the issue date stands in). */
function mockNotes(verdict: Verdict, reasons: string[], at: string, expiresOn?: string): Note[] {
  const reason = reasons[0] ?? "";
  if (verdict === "revoked") return [{ key: "revoked", params: { at, reason } }];
  if (verdict === "changed") return [{ key: "changed", params: { at, reason } }];
  if (verdict === "not_accredited_on_day") return [{ key: "not_accredited_on_day", params: { at, status: "suspended" } }];
  if (verdict === "expired" && expiresOn) return [{ key: "expired", params: { date: expiresOn } }];
  return [];
}

export function bulkCheck(user: Me, batch: string | CheckInput[]): SavedCheck {
  const s = store();
  const input: CheckInput[] = typeof batch === "string" ? dataRows(batch) : batch;
  const rows: BulkRow[] = input.map((entry, i) => {
    const problem = inputProblem(entry, i + 1);
    if (problem) return problem;
    const code = normalizeReference(entry.code);
    const base = { ...entry, row: i + 1, code };
    const rec = s.records[code];
    if (!rec) return { ...base, verdict: "unregistered", reasons: ["No Diplomark record for this code"], notes: [{ key: "not_registered" }], nameMatch: null };
    const { verdict, reasons } = mockVerdict(rec);
    const cert = s.certs.find((c) => c.summary.code === code);
    const nameMatch = cert && entry.holderName.trim() ? normName(cert.summary.holderName) === normName(entry.holderName) : null;
    const notes = mockNotes(verdict, reasons, cert?.summary.issuedOn ?? "", cert?.summary.expiresOn);
    if (!entry.pdfSha256) return { ...base, verdict, nameMatch, reasons, notes };
    const hashes = rec.cert.versions.map(v => JSON.parse(v.raw).pdfSha256);
    if (!hashes.includes(entry.pdfSha256)) return { ...base, verdict: "forged", pdf: "no_match", nameMatch, reasons: ["File does not match the demo record"], notes: [{ key: "pdf_no_match" }] };
    return { ...base, verdict, nameMatch, reasons, notes, pdf: hashes.at(-1) === entry.pdfSha256 ? "match_latest" : "match_older" };
  });
  const check: SavedCheck & { orgId: string } = {
    checkId: "chk-" + String(s.checks.length + 1).padStart(4, "0"),
    orgId: user.orgId,
    createdAt: new Date().toISOString(),
    inputCsv: typeof batch === "string" ? batch : inputCsv(batch),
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
    ...(c.expiresOn ? [`Valid through: ${c.expiresOn}`] : []),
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
