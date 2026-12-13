// Personal data in a TAR, judged on its DECODED fields, never on a substring of the raw text:
// random hex and base64 (hashes, signatures, keys, TAR ids) can contain "1999" or "Arben" by chance.
// An opaque field in its exact shape (a hash, a signature, a key, a TAR id) is not searched; every other key and value is.
// "Exact" includes the decoded length, so a short name put in `issuerSig` or `public_key` is still searched.
import { fromB64 } from "./sig";

const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
/** decoded byte length of strict, padded base64; -1 if it is not that */
const b64Bytes = (v: string) => (v.length % 4 === 0 && B64.test(v) ? fromB64(v).length : -1);
const re = (r: RegExp) => (v: string) => r.test(v);
const TAR_ID = re(/^urn:tar:eip155\.\d+:0x[0-9a-fA-F]{40}$/);
const OPAQUE: Record<string, (v: string) => boolean> = {
  holderHash: re(/^sha256:[0-9a-f]{64}$/),
  pdfSha256: re(/^[0-9a-f]{64}$/),
  // ES256: raw r||s is 64 bytes (what signTar writes); DER-encoded it is 68 to 72 bytes
  issuerSig: (v) => { const n = b64Bytes(v); return n === 64 || (n >= 68 && n <= 72); },
  // a P-256 SubjectPublicKeyInfo is exactly 91 bytes
  public_key: (v) => b64Bytes(v) === 91,
  "@context": TAR_ID,
  issuerTar: TAR_ID,
  code: re(/^(DPM|URA)-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/), // URA- = issued before the rename
};
/** Field names that would mean personal data, whatever their value. */
const PERSONAL_KEY = /name.*holder|holder.*name|birth|dob|grade|personal|idnumber|nationalid/i;

/** Every place in the TAR JSON that holds a secret (or a personal field), as "path: why". [] = clean. */
export function personalDataIn(raw: string, secrets: string[]): string[] {
  const hits: string[] = [];
  const low = secrets.map((s) => s.toLowerCase());
  const walk = (v: unknown, path: string, key: string) => {
    if (key in OPAQUE && typeof v === "string" && OPAQUE[key](v)) return;
    if (typeof v === "string" || typeof v === "number") {
      const s = String(v).toLowerCase();
      for (const x of low) if (s.includes(x)) hits.push(`${path}: contains "${x}"`);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, key));
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        if (PERSONAL_KEY.test(k) || low.some((s) => k.toLowerCase().includes(s))) hits.push(`${path}.${k}: personal field name`);
        walk(x, `${path}.${k}`, k);
      }
  };
  walk(JSON.parse(raw), "$", "");
  return hits;
}
