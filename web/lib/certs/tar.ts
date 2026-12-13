// TAR payload builders for certificates and issuers (plan §3). Everything here is pure.
// The builders, holderHash and norm live in web/lib/tar (T0); this file keeps the A7 import path
// and adds the two helpers that need randomness. lib/tar/tar.test.ts checks the output is unchanged.
import { randomBytes } from "node:crypto";
import { CODE_PREFIX } from "@/lib/verify/code";

export { buildCertTar, buildIssuerTar, holderHash, norm, type IssuerStatus } from "@/lib/tar";

export const newSalt = () => randomBytes(16).toString("hex");

// No I, O, 0, 1: readable on paper.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** DPM-XXXX-XXXX (CODE_PREFIX), unbiased (rejection sampling). Codes issued before the rename are URA-XXXX-XXXX. */
export function newCode(): string {
  let s = "";
  while (s.length < 8) {
    for (const b of randomBytes(16)) if (b < 256 - (256 % ALPHABET.length) && s.length < 8) s += ALPHABET[b % ALPHABET.length];
  }
  return `${CODE_PREFIX}-${s.slice(0, 4)}-${s.slice(4)}`;
}
