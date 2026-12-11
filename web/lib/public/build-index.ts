// Builds the public index from our database (only read-back-confirmed versions), and refuses to
// produce a file that contains a holder's name or birth date.
import type { Pool } from "pg";
import { parseTarId } from "@/lib/chain/client";
import { declaredIssuerTar } from "@/lib/certs/tar";
import { INDEX_FORMAT, type IndexRecord, type PublicIndex } from "./index-format";

export async function buildPublicIndex(pool: Pool, opts: { rpcUrl: string; explorerBase?: string }): Promise<PublicIndex> {
  const certs = (
    await pool.query(
      `SELECT c.code, c.tar_id, c.holder_name, c.holder_dob, o.name AS issuer_name, o.issuer_tar_id
         FROM certificates c JOIN orgs o ON o.id = c.org_id ORDER BY c.code`,
    )
  ).rows;
  // First pass: the certificates' own versions. Second pass: the issuer TARs they point at.
  const certTars = certs.map((c) => c.tar_id);
  const fetchVersions = async (tarIds: string[]) => (
    await pool.query(
      `SELECT tar_id, n, raw, block_number FROM tar_versions
        WHERE tar_id = ANY($1) AND read_back_ok AND block_number IS NOT NULL ORDER BY tar_id, n`,
      [tarIds],
    )
  ).rows;
  const byTar = new Map<string, { n: number; raw: string; blockNumber: number }[]>();
  const add = (rows: { tar_id: string; n: number; raw: string; block_number: string | number }[]) => {
    for (const v of rows) {
      const list = byTar.get(v.tar_id) ?? [];
      list.push({ n: v.n, raw: v.raw, blockNumber: Number(v.block_number) });
      byTar.set(v.tar_id, list);
    }
  };
  add(await fetchVersions(certTars));
  const issuerOf = (c: { tar_id: string; issuer_tar_id: string | null }) => declaredIssuerTar(byTar.get(c.tar_id)?.[0]?.raw, c.issuer_tar_id ?? "");
  add(await fetchVersions([...new Set(certs.map(issuerOf).filter(Boolean))]));

  const records: Record<string, IndexRecord> = {};
  let chainId: number | null = null;
  for (const c of certs) {
    const cert = byTar.get(c.tar_id) ?? [];
    const issuerTar = issuerOf(c);
    if (cert.length === 0 || !issuerTar) continue; // never confirmed on chain: not public
    const id = parseTarId(c.tar_id).chainId;
    if (chainId !== null && chainId !== id) throw new Error(`Certificates on different chains (${chainId} and ${id}) cannot share one index`);
    chainId = id;
    records[c.code] = { cert: { tarId: c.tar_id, versions: cert }, issuer: { tarId: issuerTar, name: c.issuer_name, versions: byTar.get(issuerTar) ?? [] } };
  }

  const index: PublicIndex = { format: INDEX_FORMAT, chainId: chainId ?? 0, rpcUrl: opts.rpcUrl, ...(opts.explorerBase ? { explorerBase: opts.explorerBase } : {}), records };

  // Self-check: nothing personal may leave. Whole name, every name part of 4+ letters, and the birth date.
  const text = JSON.stringify(index).toLowerCase();
  for (const c of certs) {
    const needles = [String(c.holder_name), ...String(c.holder_name).split(/\s+/).filter((p) => p.length >= 4), String(c.holder_dob)].map((s) => s.toLowerCase());
    for (const n of needles) if (n && text.includes(n)) throw new Error(`Refusing to export: the index contains "${n}" (holder data of ${c.code})`);
  }
  return index;
}
