// RECORD_SOURCE=static: the hosted verify-only site has no database. It serves records from
// public/public-index.json (written by scripts/export-public.mjs). The browser re-hashes every byte anyway.
import type { PublicRecord } from "@/lib/api/types";
import { parsePublicIndex, recordFromIndex, type PublicIndex } from "./index-format";

export const isStaticSource = () => process.env.RECORD_SOURCE === "static";

const TTL_MS = 60_000;
let cache: { url: string; at: number; index: PublicIndex } | null = null;

export async function loadStaticIndex(origin: string): Promise<PublicIndex> {
  const url = process.env.RECORD_INDEX_URL || `${origin}/public-index.json`;
  if (cache && cache.url === url && Date.now() - cache.at < TTL_MS) return cache.index;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`public index not available at ${url} (${res.status})`);
  const index = parsePublicIndex(await res.json());
  cache = { url, at: Date.now(), index };
  return index;
}

export async function staticPublicRecord(origin: string, code: string): Promise<PublicRecord | null> {
  return recordFromIndex(await loadStaticIndex(origin), code);
}

/** test hook */
export const _clearStaticCache = () => { cache = null; };
