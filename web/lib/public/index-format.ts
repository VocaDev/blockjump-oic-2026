// The public index: code -> TAR bytes + block numbers, no names, nothing personal (plan section 2).
// It is untrusted by design: whoever reads it re-hashes every byte against the chain.
import type { PublicRecord, VersionBytes } from "@/lib/api/types";

export const INDEX_FORMAT = "ura-public-index/1";

export type IndexRecord = {
  cert: { tarId: string; versions: VersionBytes[] };
  issuer: { tarId: string; name: string; versions: VersionBytes[] };
};
export type PublicIndex = {
  format: typeof INDEX_FORMAT;
  chainId: number;
  rpcUrl: string;
  explorerBase?: string;
  records: Record<string, IndexRecord>;
};

const isVersions = (v: unknown): v is VersionBytes[] =>
  Array.isArray(v) && v.every((x) => x && Number.isInteger(x.n) && typeof x.raw === "string" && Number.isInteger(x.blockNumber));
const isTar = (t: unknown): boolean => !!t && typeof (t as { tarId?: unknown }).tarId === "string" && isVersions((t as { versions?: unknown }).versions);

/** Parses and shape-checks an index. Throws on anything else: a broken file must not look like "no records". */
export function parsePublicIndex(json: unknown): PublicIndex {
  const j = json as Partial<PublicIndex> | null;
  if (!j || j.format !== INDEX_FORMAT || !Number.isInteger(j.chainId) || typeof j.rpcUrl !== "string" || !j.records || typeof j.records !== "object")
    throw new Error(`Not a ${INDEX_FORMAT} file`);
  for (const [code, r] of Object.entries(j.records)) {
    if (!isTar(r?.cert) || !isTar(r?.issuer) || typeof r.issuer.name !== "string") throw new Error(`Malformed record ${code} in the public index`);
  }
  return j as PublicIndex;
}

export function recordFromIndex(index: PublicIndex, code: string): PublicRecord | null {
  const r = Object.prototype.hasOwnProperty.call(index.records, code) ? index.records[code] : undefined;
  if (!r) return null;
  return {
    code,
    chainId: index.chainId,
    rpcUrl: index.rpcUrl,
    ...(index.explorerBase ? { explorerBase: index.explorerBase } : {}),
    cert: r.cert,
    issuer: r.issuer,
  };
}
