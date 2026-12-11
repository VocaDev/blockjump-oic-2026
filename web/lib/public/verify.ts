// Verifies a public record (or a whole index) against the chain, without any of our servers:
// SHA-256 of every version's bytes must equal getChecksum(n-1) read from the chain RPC.
import { createHash } from "node:crypto";
import type { PublicRecord, VersionBytes } from "@/lib/api/types";
import { createChainClient, getChecksum, parseTarId, readVersion, totalVersions } from "@/lib/chain/client";

export type TarCheck = { tarId: string; versions: number; problems: string[] };
export type RecordCheck = { code: string; ok: boolean; problems: string[]; certStatus?: string; issuerStatusOnDay?: string };

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

async function checkTar(rpcUrl: string, tarId: string, versions: VersionBytes[]): Promise<TarCheck> {
  const problems: string[] = [];
  const chain = createChainClient(rpcUrl);
  const { contract } = parseTarId(tarId);
  const total = await totalVersions(chain, contract);
  if (versions.length === 0) problems.push("no versions in the record");
  if (total !== versions.length) problems.push(`chain has ${total} version(s), the record lists ${versions.length}`);
  for (const v of versions) {
    if (v.n < 1 || v.n > total) { problems.push(`v${v.n}: not on chain`); continue; }
    try { JSON.parse(v.raw); } catch { problems.push(`v${v.n}: bytes are not JSON`); }
    const onChain = (await getChecksum(chain, contract, v.n - 1)).toLowerCase();
    if (onChain !== `0x${sha256(v.raw)}`) problems.push(`v${v.n}: SHA-256 of the bytes does not match the chain checksum`);
    const where = await readVersion(chain, contract, v.n - 1);
    if (Number(where.blockNumber) !== v.blockNumber) problems.push(`v${v.n}: block ${v.blockNumber} in the record, ${where.blockNumber} on chain`);
  }
  return { tarId, versions: versions.length, problems };
}

export async function verifyRecord(rec: PublicRecord, rpcOverride?: string): Promise<RecordCheck> {
  const rpc = rpcOverride ?? rec.rpcUrl;
  const problems: string[] = [];
  for (const tar of [rec.cert, rec.issuer]) {
    if (parseTarId(tar.tarId).chainId !== rec.chainId) problems.push(`${tar.tarId} is not on chain ${rec.chainId}`);
    try {
      problems.push(...(await checkTar(rpc, tar.tarId, tar.versions)).problems.map((p) => `${tar === rec.cert ? "certificate" : "issuer"} ${p}`));
    } catch (e) {
      problems.push(`${tar === rec.cert ? "certificate" : "issuer"} TAR could not be read from ${rpc}: ${(e as Error).message}`);
    }
  }
  let certStatus: string | undefined;
  let issuerStatusOnDay: string | undefined;
  try {
    const last = JSON.parse(rec.cert.versions.at(-1)!.raw) as { code?: string; issuerTar?: string; status?: string };
    const first = rec.cert.versions[0];
    certStatus = last.status;
    if (last.code !== rec.code) problems.push(`the certificate TAR says code ${last.code}, not ${rec.code}`);
    if (last.issuerTar !== rec.issuer.tarId) problems.push("the certificate points at a different issuer TAR than the record lists");
    const onDay = rec.issuer.versions.filter((v) => v.blockNumber <= first.blockNumber).at(-1);
    issuerStatusOnDay = onDay ? (JSON.parse(onDay.raw) as { status?: string }).status : "unknown";
  } catch {
    /* already reported as "not JSON" / "no versions" */
  }
  return { code: rec.code, ok: problems.length === 0, problems, certStatus, issuerStatusOnDay };
}
