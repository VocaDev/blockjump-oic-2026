// T3: what people type → the code we look up. `ura 7k2m 9qxd` → `URA-7K2M-9QXD`.
// Same rule as the API's normCode (lib/api/mock/store.ts), plus the demo MOCK-* codes and full verify URLs.

const URA = /^URA([A-Z0-9]{4})([A-Z0-9]{4})$/;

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
  const m = URA.exec(compact);
  if (m) return `URA-${m[1]}-${m[2]}`;
  const mock = /^MOCK[\s_-]*([A-Z]+)$/.exec(up.replace(/\s+/g, " ").trim());
  if (mock) return `MOCK-${mock[1]}`;
  return up.replace(/\s+/g, "");
}

/** True when the input looks like a code we can look up (URA-XXXX-XXXX or MOCK-*). */
export function looksLikeCode(input: string): boolean {
  const c = normCode(input);
  return /^URA-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c) || /^MOCK-[A-Z]+$/.test(c);
}
