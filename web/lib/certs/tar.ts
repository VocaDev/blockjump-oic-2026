// TAR payload builders for certificates and issuers (plan §3). Everything here is pure.
// T0 (Tringa) specifies the same functions in web/lib/tar/; until that lands, A7 uses these.
import { createHash, randomBytes } from "node:crypto";

export type IssuerStatus = "accredited" | "suspended" | "withdrawn";

/** NFD, strip accents, lowercase, collapse spaces. Also used for the bulk name match. */
export function norm(name: string): string {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** holderHash = SHA-256(salt + "|" + norm(name) + "|" + dob), "sha256:" prefixed. Salt stays in our DB. */
export function holderHash(saltHex: string, name: string, dob: string): string {
  return "sha256:" + createHash("sha256").update(`${saltHex}|${norm(name)}|${dob}`).digest("hex");
}

export const newSalt = () => randomBytes(16).toString("hex");

// No I, O, 0, 1: readable on paper.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** URA-XXXX-XXXX, unbiased (rejection sampling). */
export function newCode(): string {
  let s = "";
  while (s.length < 8) {
    for (const b of randomBytes(16)) if (b < 256 - (256 % ALPHABET.length) && s.length < 8) s += ALPHABET[b % ALPHABET.length];
  }
  return `URA-${s.slice(0, 4)}-${s.slice(4)}`;
}

export function buildCertTar(i: {
  profileTar: string;
  code: string;
  issuerId: string;
  issuerTar: string;
  programme: string;
  issuedOn: string;
  holderHash: string;
  pdfSha256: string;
  status: "active" | "revoked";
  supersedes: number;
  reason: string;
}) {
  return {
    "@context": i.profileTar,
    type: "UraCertificate",
    code: i.code,
    issuerId: i.issuerId,
    issuerTar: i.issuerTar,
    programme: i.programme,
    issuedOn: i.issuedOn,
    holderHash: i.holderHash,
    pdfSha256: i.pdfSha256,
    status: i.status,
    supersedes: i.supersedes,
    reason: i.reason,
  };
}

export function buildIssuerTar(i: {
  profileTar: string;
  issuerId: string;
  name: string;
  accreditationRef: string;
  status: IssuerStatus;
  effectiveFrom: string;
  issuedAt: string;
  reason?: string;
}) {
  return {
    "@context": i.profileTar,
    type: "UraIssuer",
    issuerId: i.issuerId,
    name: i.name,
    accreditationRef: i.accreditationRef,
    status: i.status,
    effectiveFrom: i.effectiveFrom,
    organization_key: { public_key: "not-used-in-poc", issued: i.issuedAt },
    keyVersion: 1,
    ...(i.reason ? { reason: i.reason } : {}),
  };
}

/** The issuer TAR a certificate declares in its first version: the record must follow that pointer, not the org's current one. */
export function declaredIssuerTar(rawV1: string | undefined, fallback: string): string {
  try {
    const t = (JSON.parse(rawV1 ?? "") as { issuerTar?: unknown }).issuerTar;
    return typeof t === "string" && t ? t : fallback;
  } catch {
    return fallback;
  }
}
