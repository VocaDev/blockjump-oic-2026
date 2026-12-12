// Personal data in a TAR, judged on its DECODED fields, never on a substring of the raw text:
// random hex and base64 (hashes, signatures, keys, TAR ids) can contain "1999" or "Arben" by chance.
// An opaque field in its exact shape (a hash, a signature, a TAR id) is not searched; every other key and value is.
const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const TAR_ID = /^urn:tar:eip155\.\d+:0x[0-9a-fA-F]{40}$/;
const OPAQUE: Record<string, RegExp> = {
  holderHash: /^sha256:[0-9a-f]{64}$/,
  pdfSha256: /^[0-9a-f]{64}$/,
  issuerSig: B64,
  public_key: B64,
  "@context": TAR_ID,
  issuerTar: TAR_ID,
  code: /^URA-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/,
};
/** Field names that would mean personal data, whatever their value. */
const PERSONAL_KEY = /name.*holder|holder.*name|birth|dob|grade|personal|idnumber|nationalid/i;

/** Every place in the TAR JSON that holds a secret (or a personal field), as "path: why". [] = clean. */
export function personalDataIn(raw: string, secrets: string[]): string[] {
  const hits: string[] = [];
  const low = secrets.map((s) => s.toLowerCase());
  const walk = (v: unknown, path: string, key: string) => {
    if (key in OPAQUE && typeof v === "string" && OPAQUE[key].test(v)) return;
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
