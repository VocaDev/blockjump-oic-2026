// T3: what people type → the code we look up. `dpm 7k2m 9qxd` → `DPM-7K2M-9QXD`.
// New certificates get DPM-… codes; certificates issued before the rename keep their URA-… code and still verify.
// Same rule as the API's normCode (lib/api/mock/store.ts), plus the demo MOCK-* codes and full verify URLs.

/** Prefix of newly issued codes. */
export const CODE_PREFIX = "DPM";
/** Prefix of codes issued before the product was renamed; still accepted everywhere. */
export const LEGACY_CODE_PREFIX = "URA";

const PREFIXED = /^(DPM|URA)([A-Z0-9]{4})([A-Z0-9]{4})$/;
/** A canonical certificate code: DPM-XXXX-XXXX, or the older URA-XXXX-XXXX. */
export const CODE_SHAPE = /^(DPM|URA)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
export const isCertCode = (code: string): boolean => CODE_SHAPE.test(code);

export function normCode(input: string): string {
  let s = input.trim();
  // a pasted verify URL: take the part after /v/
  const fromUrl = /\/v\/([^/?#\s]+)/i.exec(s);
  if (fromUrl) {
    try {
      s = decodeURIComponent(fromUrl[1]);
    } catch {
      s = fromUrl[1];
    }
  }
  const up = s.toUpperCase();
  const compact = up.replace(/[^A-Z0-9]/g, "");
  const m = PREFIXED.exec(compact);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const mock = /^MOCK[\s_-]*([A-Z]+)$/.exec(up.replace(/\s+/g, " ").trim());
  if (mock) return `MOCK-${mock[1]}`;
  return up.replace(/\s+/g, "");
}

/** True when the input looks like a code we can look up (DPM-XXXX-XXXX, the older URA-XXXX-XXXX, or MOCK-*). */
export function looksLikeCode(input: string): boolean {
  const c = normCode(input);
  return isCertCode(c) || /^MOCK-[A-Z]+$/.test(c);
}
