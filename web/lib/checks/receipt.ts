// Check receipts: pure builders. A receipt says WHAT was checked and WHEN, never WHO or WHICH PERSON:
//   checkId, verifier organisation id, time claimed, a list of {certificate TAR id, version, verdict},
//   and a SHA-256 of the input. No holder names, no codes, no file names, no CSV contents.
import { createHash } from "node:crypto";
import { canonical } from "@/lib/tar";

export type ReceiptItem = { tar: string; version: number; verdict: string };

/** What we keep (and may send again on a retry). The "@context" profile is added when it is written. */
export type ReceiptPayload = {
  checkId: string;
  verifierOrg: string;
  /** ISO time the server claims; the block time is the proof */
  checkedAt: string;
  inputSha256: string;
  rows: number;
  /** rows without a certificate record (unknown code, unreadable file, ...) */
  unresolved: number;
  results: ReceiptItem[];
};

/** What the engine knows about a checked row. Everything else about the row stays out of the receipt. */
export type RowRef = { tarId: string; version: number; verdict: string };

export const inputSha256 = (inputText: string) => createHash("sha256").update(inputText, "utf8").digest("hex");

export function receiptPayload(i: { checkId: string; orgId: string; at: Date; inputText: string; rows: number; refs: (RowRef | undefined)[] }): ReceiptPayload {
  const seen = new Set<string>();
  const results: ReceiptItem[] = [];
  for (const r of i.refs) {
    if (!r) continue;
    const key = `${r.tarId}|${r.version}|${r.verdict}`;
    if (seen.has(key)) continue; // the same record twice in a list is one line
    seen.add(key);
    results.push({ tar: r.tarId, version: r.version, verdict: r.verdict });
  }
  return {
    checkId: i.checkId,
    verifierOrg: i.orgId,
    checkedAt: i.at.toISOString(),
    inputSha256: inputSha256(i.inputText),
    rows: i.rows,
    unresolved: i.refs.filter((r) => !r).length,
    results,
  };
}

/** The TAR body, exactly as it is written ("type" like the other records, profile through "@context"). */
export function buildReceiptTar(profileTar: string, p: ReceiptPayload) {
  return {
    "@context": profileTar,
    type: "UraCheckReceipt" as const,
    checkId: p.checkId,
    verifierOrg: p.verifierOrg,
    checkedAt: p.checkedAt,
    inputSha256: p.inputSha256,
    rows: p.rows,
    unresolved: p.unresolved,
    results: p.results,
  };
}

/** The receipt profile TAR (JSON-LD terms, like the issuer and certificate profiles). Fixed content: no "now". */
export const receiptProfile = {
  "@context": {
    schema: "https://schema.org/",
    checkId: "schema:identifier",
    verifierOrg: "schema:agent",
    checkedAt: "schema:dateCreated",
    inputSha256: "schema:sha256",
    results: "schema:result",
  },
  type: "ura-check-receipt-profile",
  organization_key: { public_key: "not-used-in-poc", issued: "2026-12-12T00:00:00Z" },
};

/** Canonical text, for tests and for the size check. Throws on non-ASCII, like the Registry client would. */
export const receiptText = (profileTar: string, p: ReceiptPayload) => canonical(buildReceiptTar(profileTar, p));
