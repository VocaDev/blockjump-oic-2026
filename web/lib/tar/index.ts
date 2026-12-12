// T0 (Tringa): TAR builders and canonical JSON (plan §3). Pure functions, no I/O.
// Rules: keys sorted recursively, no whitespace, ASCII-only strings, integers only (no floats).
// A non-ASCII value THROWS here: names and other free text never go on chain, so a non-ASCII
// value in a TAR is a bug we want to see, not something to escape silently.
import { createHash } from "node:crypto";

export type IssuerStatus = "accredited" | "suspended" | "withdrawn";
export type CertStatus = "active" | "revoked";

const NON_ASCII = /[^\x20-\x7e]/;

/** Canonical JSON: sorted keys at every level, no whitespace. Throws on non-ASCII, floats, NaN, undefined in arrays. */
export function canonical(value: unknown, path = "$"): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new Error(`${path}: TARs hold integers only (got ${value})`);
    return String(value);
  }
  if (typeof value === "string") {
    const bad = NON_ASCII.exec(value);
    if (bad) throw new Error(`${path}: non-ASCII character U+${bad[0].charCodeAt(0).toString(16).padStart(4, "0").toUpperCase()} in a TAR value`);
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return "[" + value.map((v, i) => canonical(v, `${path}[${i}]`)).join(",") + "]";
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    const keys = Object.keys(o).filter((k) => o[k] !== undefined).sort();
    return "{" + keys.map((k) => canonical(k, `${path} key`) + ":" + canonical(o[k], `${path}.${k}`)).join(",") + "}";
  }
  throw new Error(`${path}: cannot put a ${typeof value} in a TAR`);
}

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
  status: IssuerStatus;
  /** YYYY-MM-DD, a claim; verdicts use the recorded (block) time */
  effectiveFrom: string;
  /** organization_key.issued, ISO time; fixed per issuer */
  issuedAt: string;
  reason?: string;
  keyVersion?: number;
};

/** ISSUER TAR (plan §3). One per issuer; each status change is a PUT of the next version. */
export function buildIssuerTar(i: IssuerTarInput) {
  return {
    "@context": i.profileTar,
    type: "UraIssuer" as const,
    issuerId: i.issuerId,
    name: i.name,
    accreditationRef: i.accreditationRef,
    status: i.status,
    effectiveFrom: i.effectiveFrom,
    organization_key: { public_key: "not-used-in-poc", issued: i.issuedAt },
    keyVersion: i.keyVersion ?? 1,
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
