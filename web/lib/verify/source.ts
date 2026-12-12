// T5/T7 (Tringa): where the verify page gets the (untrusted) record from.
//   api    : GET /api/public/records/:code (default)
//   static : /public-index.json, written by scripts/export-public.mjs for the hosted verify page (RECORD_SOURCE=static)
//   bundle : an evidence bundle file the user drops on /v (GET /api/bundle/:code)
// Every source is untrusted by design: every byte is re-hashed against the chain.
import { api, ApiError } from "@/lib/api/client";
import type { PublicRecord } from "@/lib/api/types";
import type { RecordSource } from "./types";

export const RECORD_SOURCE: RecordSource = process.env.NEXT_PUBLIC_RECORD_SOURCE === "static" ? "static" : "api";

export async function apiRecord(code: string): Promise<PublicRecord | null> {
  try {
    return await api.publicRecord(code);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

let staticIndex: Promise<Record<string, PublicRecord>> | null = null;
/** /public-index.json: `{ "<code>": PublicRecord }` or `{ "records": { ... } }` or `[PublicRecord, ...]`. */
async function staticRecords(url: string): Promise<Record<string, PublicRecord>> {
  staticIndex ??= fetch(url, { cache: "no-store" }).then(async (r) => {
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return indexFrom(await r.json());
  });
  try {
    return await staticIndex;
  } catch (e) {
    staticIndex = null; // retry next time
    throw e;
  }
}

export async function staticRecord(code: string, url = "/public-index.json"): Promise<PublicRecord | null> {
  return (await staticRecords(url))[code] ?? null;
}

/** Candidates only. VerifyView checks the selected version's bytes and on-chain checksum. */
export async function pdfCandidates(hash: string): Promise<string[]> {
  if (RECORD_SOURCE !== "static") return (await api.publicPdfCodes(hash)).codes;
  const records = await staticRecords("/public-index.json");
  return Object.values(records).filter(record => record.cert.versions.some(version => {
    try { return JSON.parse(version.raw)?.pdfSha256?.toLowerCase() === hash; }
    catch { return false; }
  })).map(record => record.code);
}

export function indexFrom(json: unknown): Record<string, PublicRecord> {
  const out: Record<string, PublicRecord> = {};
  const add = (r: unknown) => {
    if (isRecord(r)) out[r.code] = r;
  };
  if (Array.isArray(json)) json.forEach(add);
  else if (json && typeof json === "object") {
    const o = json as Record<string, unknown>;
    if (isRecord(o)) add(o);
    else Object.values(o.records && typeof o.records === "object" ? (o.records as object) : o).forEach(add);
  }
  return out;
}

/** Shape check only (the chain check is what makes it trustworthy). */
export function isRecord(x: unknown): x is PublicRecord {
  const r = x as PublicRecord;
  return (
    !!r && typeof r === "object" && typeof r.code === "string" && typeof r.chainId === "number" &&
    !!r.cert && typeof r.cert.tarId === "string" && Array.isArray(r.cert.versions) &&
    !!r.issuer && typeof r.issuer.tarId === "string" && Array.isArray(r.issuer.versions) &&
    [...r.cert.versions, ...r.issuer.versions].every((v) => typeof v?.n === "number" && typeof v?.raw === "string" && typeof v?.blockNumber === "number")
  );
}

export const recordFetcher = (source: RecordSource) => (source === "static" ? staticRecord : apiRecord);
