// Canonical JSON for TARs: keys sorted recursively, no whitespace, ASCII only
// (non-ASCII becomes \uXXXX), integers only. The Registry hashes the text exactly as
// sent, so what we send is what is hashed (A2 proved /version/raw returns the same bytes).
import { createHash } from "node:crypto";

export { canonicalJson } from "@/lib/tar/canonical"; // one implementation: also used to sign and verify school signatures

/** SHA-256 of the text, hex without 0x (the form stored in our index and fixtures). */
export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}
