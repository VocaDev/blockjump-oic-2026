// Canonical JSON for TARs: keys sorted recursively, no whitespace, ASCII only
// (non-ASCII becomes \uXXXX), integers only. The Registry hashes the text exactly as
// sent, so what we send is what is hashed (A2 proved /version/raw returns the same bytes).
import { createHash } from "node:crypto";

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

/** SHA-256 of the text, hex without 0x (the form stored in our index and fixtures). */
export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}
