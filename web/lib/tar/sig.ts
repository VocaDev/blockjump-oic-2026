// School signatures on CERT TARs: ECDSA P-256 + SHA-256 (ES256) with Web Crypto, so the same code
// signs on the server (Node >= 20) and verifies in the browser. No Node imports here.
// Signed text = the Registry's canonical JSON (non-ASCII as \uXXXX) of the CERT payload WITHOUT `issuerSig` (it includes `keyVersion`).
// The public key is published in the ISSUER TAR's `organization_key`; a new key = a new ISSUER version.
import { canonicalJson } from "./canonical";

export const SIG_ALG = "ES256" as const;

/** Who holds the private key: the school (non-extractable, in its browser) or the platform (pilot). */
export type KeyCustody = "school" | "platform";

/** `organization_key` of an ISSUER TAR version that publishes a signing key. */
export type OrgKey = {
  alg: typeof SIG_ALG;
  /** base64 of the DER SubjectPublicKeyInfo */
  public_key: string;
  keyVersion: number;
  /** ISO time, seconds precision */
  keyCreatedAt: string;
  issued: string;
  /** "school" = the school holds the private key; absent (older versions) or "platform" = the platform holds it */
  custody?: KeyCustody;
};

/** Custody of a published key, read from the hashed ISSUER bytes. Anything but "school" counts as platform-held. */
export const custodyOf = (k: Pick<OrgKey, "custody">): KeyCustody => (k.custody === "school" ? "school" : "platform");

const EC = { name: "ECDSA", namedCurve: "P-256" } as const;
const SIGN = { name: "ECDSA", hash: "SHA-256" } as const;
const subtle = () => globalThis.crypto.subtle;

export function toB64(bytes: ArrayBuffer | Uint8Array): string {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of u) s += String.fromCharCode(b);
  return btoa(s);
}
export function fromB64(b64: string): Uint8Array {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}

/** The exact text a signature covers (the bytes the Registry stores, minus `issuerSig`). Throws on floats. */
export function signedText(tar: Record<string, unknown>): string {
  const { issuerSig: _drop, ...rest } = tar;
  void _drop;
  return canonicalJson(rest);
}

/** Returns the payload with `keyVersion` and `issuerSig` set (any old `issuerSig` is replaced). */
export async function signTar<T extends Record<string, unknown>>(tar: T, privateKey: CryptoKey, keyVersion: number) {
  const { issuerSig: _old, ...rest } = tar;
  void _old;
  const payload = { ...rest, keyVersion };
  const sig = await subtle().sign(SIGN, privateKey, new TextEncoder().encode(signedText(payload)));
  return { ...payload, issuerSig: toB64(sig) };
}

export const importPublicKey = (spkiB64: string) => subtle().importKey("spki", fromB64(spkiB64) as BufferSource, EC, false, ["verify"]);

/** true only for a well-formed signature that matches; any malformed input is simply false. */
export async function verifyTarSig(tar: Record<string, unknown>, spkiB64: string): Promise<boolean> {
  try {
    if (typeof tar.issuerSig !== "string") return false;
    const key = await importPublicKey(spkiB64);
    return await subtle().verify(SIGN, key, fromB64(tar.issuerSig) as BufferSource, new TextEncoder().encode(signedText(tar)));
  } catch {
    return false;
  }
}

/** The published key of an ISSUER version, or null for the legacy placeholder / no key. */
export function orgKeyOf(issuerData: Record<string, unknown> | null | undefined): OrgKey | null {
  const k = issuerData?.organization_key as Partial<OrgKey> | undefined;
  if (!k || k.alg !== SIG_ALG || typeof k.public_key !== "string" || !Number.isSafeInteger(k.keyVersion)) return null;
  return k as OrgKey;
}

/** Short SHA-256 of the DER public key: 16 hex characters in groups of 4. */
export async function keyFingerprint(spkiB64: string): Promise<string> {
  const d = new Uint8Array(await subtle().digest("SHA-256", fromB64(spkiB64) as BufferSource));
  const hex = Array.from(d.slice(0, 8), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.match(/.{4}/g)!.join(" ");
}

/** A fresh extractable key pair, as stored by the server (PKCS8 private, SPKI public, base64). */
export async function generateKeyPair(): Promise<{ publicSpki: string; privatePkcs8: string }> {
  const kp = (await subtle().generateKey(EC, true, ["sign", "verify"])) as CryptoKeyPair;
  return {
    publicSpki: toB64(await subtle().exportKey("spki", kp.publicKey)),
    privatePkcs8: toB64(await subtle().exportKey("pkcs8", kp.privateKey)),
  };
}

/** Non-extractable signing key from PKCS8 base64. */
export const importPrivateKey = (pkcs8B64: string) => subtle().importKey("pkcs8", fromB64(pkcs8B64) as BufferSource, EC, false, ["sign"]);
