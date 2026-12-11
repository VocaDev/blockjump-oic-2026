// PLACEHOLDER owned by Arianit (A1). In-browser mock of the §2.1 API, kept in localStorage.
import type { CertSummary, IssueCertBody, IssuerStatusBody, IssuerSummary, Me, Role, UpdateCertBody } from "../types";
import { ApiError } from "../errors";
import usersSeed from "./users.json";
import issuersSeed from "./issuers.json";
import certsSeed from "./certs.json";
import { renderCertificatePdf } from "../../pdf/certificate";

type MockUser = Me & { password: string };
type MockIssuer = IssuerSummary & { orgId: string; accreditationRef: string; colour: string };
type MockCert = Omit<CertSummary, "verifyUrl" | "pdfUrl" | "warning"> & { orgId: string; grade: string; warning?: string };
type Store = { issuers: MockIssuer[]; certs: MockCert[]; sessionUserId: string | null };

const KEY = "ura-mock-v1";
const users = usersSeed as MockUser[];
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function load(): Store {
  if (typeof window !== "undefined") {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Store;
  }
  return { issuers: structuredClone(issuersSeed) as MockIssuer[], certs: structuredClone(certsSeed) as MockCert[], sessionUserId: null };
}
function save(s: Store) { if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(s)); }
export function resetMock() { if (typeof window !== "undefined") window.localStorage.removeItem(KEY); }

const verifyBase = () => process.env.NEXT_PUBLIC_VERIFY_BASE || (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
const toSummary = (c: MockCert): CertSummary => {
  const { orgId: _o, grade: _g, ...rest } = c;
  return { ...rest, verifyUrl: `${verifyBase()}/v/${c.code}`, pdfUrl: `/api/certs/${c.code}/pdf` };
};
const publicMe = (u: MockUser): Me => ({ id: u.id, email: u.email, role: u.role, orgId: u.orgId, orgName: u.orgName });

function current(s: Store): MockUser {
  const u = users.find((x) => x.id === s.sessionUserId);
  if (!u) throw new ApiError(401, "unauthorized", "Ju lutem hyni përsëri.");
  return u;
}
function requireIssuer(s: Store) {
  const u = current(s);
  if (u.role !== "issuer_admin" && u.role !== "issuer_staff") throw new ApiError(403, "forbidden", "Vetëm stafi i institucionit.");
  return u;
}

export async function login(email: string, password: string): Promise<Me> {
  await wait();
  const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
  if (!u) throw new ApiError(401, "bad_credentials", "Email-i ose fjalëkalimi nuk është i saktë.");
  const s = load(); s.sessionUserId = u.id; save(s);
  return publicMe(u);
}
export async function demoLogin(role: Role): Promise<Me> {
  const u = users.find((x) => x.role === role)!;
  return login(u.email, u.password);
}
export async function logout() { const s = load(); s.sessionUserId = null; save(s); return {}; }
export async function me(): Promise<Me> { await wait(50); return publicMe(current(load())); }

export async function listCerts(): Promise<CertSummary[]> {
  await wait();
  const s = load(); const u = requireIssuer(s);
  return s.certs.filter((c) => c.orgId === u.orgId).map(toSummary);
}

const ALPH = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
function newCode(s: Store) {
  for (;;) {
    const r = Array.from({ length: 8 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join("");
    const code = `URA-${r.slice(0, 4)}-${r.slice(4)}`;
    if (!s.certs.some((c) => c.code === code)) return code;
  }
}

export async function issueCert(b: IssueCertBody): Promise<CertSummary> {
  await wait(600);
  const s = load(); const u = requireIssuer(s);
  for (const k of ["holderName", "holderDob", "programme", "grade", "issuedOn"] as const)
    if (!b[k]?.trim()) throw new ApiError(400, "missing_field", `Mungon fusha: ${k}`);
  if (b.holderName.toLowerCase().includes("fail")) throw new ApiError(502, "read_back_failed", "Regjistri u përgjigj, por zinxhiri nuk e konfirmoi shkrimin.");
  const issuer = s.issuers.find((i) => i.orgId === u.orgId);
  const cert: MockCert = {
    orgId: u.orgId, code: newCode(s), tarId: `urn:tar:eip155.31337:0x${Math.random().toString(16).slice(2, 10)}`,
    version: 1, status: "active", holderName: b.holderName.trim(), programme: b.programme.trim(), issuedOn: b.issuedOn,
    grade: b.grade.trim(), readBack: true,
    warning: issuer && issuer.status !== "accredited" ? `Institucioni juaj është "${issuer.status}": verifikimi do të tregojë "not_accredited_on_day".` : undefined,
  };
  s.certs.unshift(cert); save(s);
  return toSummary(cert);
}

export async function updateCert(code: string, b: UpdateCertBody): Promise<CertSummary> {
  await wait(600);
  const s = load(); const u = requireIssuer(s);
  const c = s.certs.find((x) => x.code === code && x.orgId === u.orgId);
  if (!c) throw new ApiError(404, "not_found", "Certifikata nuk u gjet.");
  if (!b.reason?.trim()) throw new ApiError(400, "reason_required", "Arsyeja është e detyrueshme.");
  if (c.status === "revoked") throw new ApiError(409, "already_revoked", "Certifikata është revokuar tashmë.");
  if (b.action === "revoke") c.status = "revoked";
  else { if (!b.grade?.trim()) throw new ApiError(400, "grade_required", "Shkruani notën e re."); c.grade = b.grade.trim(); }
  c.version += 1; save(s);
  return toSummary(c);
}

export async function listIssuers(): Promise<IssuerSummary[]> {
  await wait();
  const s = load(); current(s);
  return s.issuers.map(({ issuerId, tarId, name, status, version }) => ({ issuerId, tarId, name, status, version }));
}

export async function setIssuerStatus(issuerId: string, b: IssuerStatusBody): Promise<IssuerSummary> {
  await wait(600);
  const s = load(); const u = current(s);
  if (u.role !== "accreditor") throw new ApiError(403, "forbidden", "Vetëm akreditori.");
  const i = s.issuers.find((x) => x.issuerId === issuerId);
  if (!i) throw new ApiError(404, "not_found", "Institucioni nuk u gjet.");
  i.status = b.status; i.accreditationRef = b.accreditationRef || i.accreditationRef; i.version += 1; save(s);
  const { issuerId: id, tarId, name, status, version } = i;
  return { issuerId: id, tarId, name, status, version };
}

/** Mock PDF: rendered in the browser with F2's renderCertificatePdf, returned as a blob URL. */
export async function pdfHref(code: string): Promise<string> {
  const s = load(); const u = requireIssuer(s);
  const c = s.certs.find((x) => x.code === code && x.orgId === u.orgId);
  if (!c) throw new ApiError(404, "not_found", "Certifikata nuk u gjet.");
  const issuer = s.issuers.find((i) => i.orgId === c.orgId);
  const bytes = await renderCertificatePdf({
    code: c.code, holderName: c.holderName, programme: c.programme, grade: c.grade, issuedOn: c.issuedOn,
    issuerName: issuer?.name ?? u.orgName, accreditationRef: issuer?.accreditationRef, colour: issuer?.colour,
    verifyUrl: toSummary(c).verifyUrl,
  });
  return URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
}
