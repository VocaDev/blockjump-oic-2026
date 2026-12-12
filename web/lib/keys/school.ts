// The only input accepted for a school-held key: {"publicKey": "<SPKI base64 of an ECDSA P-256 key>"}.
// Anything else in the body (a "privateKey", "d", "pkcs8" ...) is refused, and so is any value that is not
// a P-256 public key: a private key never reaches storage, not even by mistake. No Node imports.
import { fromB64, importPublicKey } from "@/lib/tar/sig";

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
/** DER length of a P-256 SubjectPublicKeyInfo (uncompressed point) */
const P256_SPKI_BYTES = 91;

export type PublicKeyInput = { publicKey: string } | { error: "unexpected_field" | "invalid_public_key"; message: string };

export async function readSchoolPublicKey(body: unknown): Promise<PublicKeyInput> {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).join() !== "publicKey")
    return { error: "unexpected_field", message: "Send only {\"publicKey\"}: a private key is never accepted." };
  const pk = (body as { publicKey: unknown }).publicKey;
  const bad = { error: "invalid_public_key" as const, message: "publicKey must be an ECDSA P-256 public key (SPKI, base64)." };
  if (typeof pk !== "string" || pk.length > 200 || !B64.test(pk) || fromB64(pk).length !== P256_SPKI_BYTES) return bad;
  try {
    await importPublicKey(pk);
  } catch {
    return bad;
  }
  return { publicKey: pk };
}
