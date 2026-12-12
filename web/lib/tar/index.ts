// T0 (Tringa): TAR builders and canonical JSON (plan §3). Pure functions, no I/O.
// Rules: keys sorted recursively, no whitespace, ASCII-only strings, integers only (no floats).
// A non-ASCII value THROWS here: names and other free text never go on chain, so a non-ASCII
// value in a TAR is a bug we want to see, not something to escape silently.
import { createHash } from "node:crypto";
import { canonical } from "./canonical";
import type { OrgKey } from "./sig";
import type { Accreditation, IssuerStatus } from "@/lib/issuers/details";

export type { IssuerStatus };
export type CertStatus = "active" | "revoked";

export { canonical };

/** NFD, strip accents, lowercase, collapse spaces. Also used for the bulk name match. */
export function norm(name: string): string {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** The one name comparison: bulk check and the single-page name check both use it. */
export const sameName = (a: string, b: string): boolean => norm(a) === norm(b);

/** holderHash = "sha256:" + SHA-256(salt + "|" + norm(name) + "|" + dob). The salt stays in our DB only. */
export function holderHash(saltHex: string, name: string, dob: string): string {
  if (!/^[0-9a-f]{32}$/.test(saltHex)) throw new Error("salt must be 16 random bytes as 32 lowercase hex characters");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) throw new Error("dob must be YYYY-MM-DD");
  return "sha256:" + createHash("sha256").update(`${saltHex}|${norm(name)}|${dob}`, "utf8").digest("hex");
}

export type IssuerTarInput = {
  /** profile TAR id, e.g. urn:tar:eip155.31337:0x... */
  profileTar: string;
  issuerId: string;
  name: string;
  accreditationRef: string;
  nui?: string;
  accreditation?: Accreditation;
  status: IssuerStatus;
  /** YYYY-MM-DD, a claim; verdicts use the recorded (block) time */
  effectiveFrom: string;
  /** organization_key.issued, ISO time; fixed per issuer */
  issuedAt: string;
  reason?: string;
  keyVersion?: number;
  /** the school's published signing key; absent = the legacy "not-used-in-poc" placeholder */
  orgKey?: OrgKey;
};

/** ISSUER TAR (plan §3). One per issuer; each status change is a PUT of the next version. */
export function buildIssuerTar(i: IssuerTarInput) {
  return {
    "@context": i.profileTar,
    type: "UraIssuer" as const,
    issuerId: i.issuerId,
    name: i.name,
    accreditationRef: i.accreditationRef,
    ...(i.nui ? { nui: i.nui } : {}),
    ...(i.accreditation ? { accreditation: i.accreditation } : {}),
    status: i.status,
    effectiveFrom: i.effectiveFrom,
    organization_key: i.orgKey ?? { public_key: "not-used-in-poc", issued: i.issuedAt },
    keyVersion: i.orgKey?.keyVersion ?? i.keyVersion ?? 1,
    ...(i.reason ? { reason: i.reason } : {}),
  };
}

export type CertTarInput = {
  profileTar: string;
  code: string;
  issuerId: string;
  issuerTar: string;
  programme: string;
  issuedOn: string;
  expiresOn?: string;
  holderHash: string;
  /** SHA-256 hex of the exact PDF bytes (binds the grade without putting it on chain) */
  pdfSha256: string;
  status: CertStatus;
  /** the version this one replaces; 0 for v1 */
  supersedes: number;
  reason: string;
};

/** CERT TAR (plan §3). Corrections and revocations are PUTs of the next version. */
export function buildCertTar(i: CertTarInput) {
  return {
    "@context": i.profileTar,
    type: "UraCertificate" as const,
    code: i.code,
    issuerId: i.issuerId,
    issuerTar: i.issuerTar,
    programme: i.programme,
    issuedOn: i.issuedOn,
    ...(i.expiresOn !== undefined ? { expiresOn: i.expiresOn } : {}),
    holderHash: i.holderHash,
    pdfSha256: i.pdfSha256,
    status: i.status,
    supersedes: i.supersedes,
    reason: i.reason,
  };
}

/** Canonical text of a built TAR: exactly the bytes to POST/PUT (and that the chain checksum covers). */
export const tarText = (tar: object): string => canonical(tar);
