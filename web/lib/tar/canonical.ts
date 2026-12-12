// Canonical JSON for TARs (plan §3). No Node imports: the browser verify uses it to rebuild the signed text.
// Rules: keys sorted recursively, no whitespace, ASCII-only strings, integers only (no floats).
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

/**
 * The Registry's canonical JSON: same ordering, but non-ASCII is escaped as \uXXXX instead of throwing.
 * These are the exact bytes we POST/PUT, so signatures are made and checked over this text too
 * (programmes and reasons may be Albanian or German: "Ndihmës Infermier", "Straße").
 */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new Error("TARs hold integers only, no floats");
    return String(value);
  }
  if (typeof value === "string")
    return JSON.stringify(value).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    return (
      "{" +
      Object.keys(o)
        .filter((k) => o[k] !== undefined)
        .sort()
        .map((k) => canonicalJson(k) + ":" + canonicalJson(o[k]))
        .join(",") +
      "}"
    );
  }
  throw new Error(`Cannot serialise ${typeof value} into a TAR`);
}
