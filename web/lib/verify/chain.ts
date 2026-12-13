// T2/T5 (Tringa): ChainReaders. The browser reads the chain itself (viem, straight to the RPC);
// if the RPC blocks the browser (CORS), it falls back to the same-origin /api/rpc pass-through and says so.
import { createPublicClient, http, type Address, type PublicClient } from "viem";
import { tarAbi } from "@/lib/chain/abi";
import type { PublicRecord } from "@/lib/api/types";
import { sha256Hex } from "./hash";
import type { ChainReader } from "./types";

function viemReader(client: PublicClient, label: string, viaProxy: boolean): ChainReader {
  const addr = (c: string) => c as Address;
  return {
    label,
    viaProxy,
    mock: false,
    chainId: () => client.getChainId(),
    totalVersions: async (c) => Number(await client.readContract({ address: addr(c), abi: tarAbi, functionName: "totalVersions" })),
    getChecksum: (c, i) => client.readContract({ address: addr(c), abi: tarAbi, functionName: "getChecksum", args: [BigInt(i)] }),
    owner: (c) => client.readContract({ address: addr(c), abi: tarAbi, functionName: "owner" }),
    updatedAt: async (c, i, blockNumber, owner) => {
      const b = BigInt(blockNumber);
      const logs = await client.getContractEvents({
        address: addr(c),
        abi: tarAbi,
        eventName: "Updated",
        args: { version: BigInt(i) },
        fromBlock: b,
        toBlock: b,
      });
      if (logs.length === 0) return null;
      if (i === 0) {
        const receipt = await client.getTransactionReceipt({ hash: logs[0].transactionHash });
        if (receipt.contractAddress?.toLowerCase() !== c.toLowerCase() || receipt.from.toLowerCase() !== owner.toLowerCase()) return null;
      }
      const block = await client.getBlock({ blockNumber: b });
      return { blockTime: Number(block.timestamp) };
    },
  };
}

/** ~4 s per call, at most one retry; probes (is the chain there at all?) use retryCount 0 so a dead chain answers in ~8 s at worst. */
export function rpcReader(rpcUrl: string, viaProxy = false, retryCount = 1): ChainReader {
  const client = createPublicClient({ transport: http(rpcUrl, { retryCount, retryDelay: 250, timeout: 4_000 }) });
  return viemReader(client, viaProxy ? `${rpcUrl} (Diplomark proxy)` : rpcUrl, viaProxy);
}

/**
 * The RPC comes from the deployment. Tries it directly; if that fails
 * (CORS or network), tries `proxyUrl` (default /api/rpc). Throws if neither answers.
 */
export async function browserChain(_record: PublicRecord | null, opts: { rpcUrl?: string; proxyUrl?: string | null } = {}): Promise<ChainReader> {
  const url = opts.rpcUrl || process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";
  try {
    await rpcReader(url, false, 0).chainId();
    return rpcReader(url);
  } catch (first) {
    const proxy = opts.proxyUrl === undefined ? "/api/rpc" : opts.proxyUrl;
    if (!proxy) throw first;
    const proxyUrl = typeof window === "undefined" ? proxy : new URL(proxy, window.location.origin).toString();
    try {
      await rpcReader(proxyUrl, true, 0).chainId();
      return rpcReader(proxyUrl, true);
    } catch {
      throw first;
    }
  }
}

/**
 * MOCK mode only (NEXT_PUBLIC_API_MOCK=1, no chain running): a pretend chain that agrees with the record.
 * It proves nothing; the verify page shows a yellow "demo chain" warning whenever it is used.
 * Block times: a fixed start + 12 s per block, so the pages look like the real thing.
 */
export function mockChainFromRecord(record: PublicRecord | null, opts: { tamper?: boolean } = {}): ChainReader {
  const T0 = Date.parse("2026-12-12T08:00:00Z") / 1000;
  const byContract = new Map<string, PublicRecord["cert"]["versions"]>();
  if (record) {
    for (const t of [record.cert, record.issuer]) {
      const m = /:(?:0x)?([0-9a-fA-F]{40})$/.exec(t.tarId);
      if (m) byContract.set(("0x" + m[1]).toLowerCase(), t.versions);
    }
  }
  const versions = (c: string) => [...(byContract.get(c.toLowerCase()) ?? [])].sort((a, b) => a.n - b.n);
  return {
    label: "demo chain (mock mode, nothing is read)",
    viaProxy: false,
    mock: true,
    chainId: async () => record?.chainId ?? 31337,
    totalVersions: async (c) => versions(c).length,
    getChecksum: async (c, i) => {
      const v = versions(c)[i];
      if (!v) throw new Error(`no version ${i}`);
      return "0x" + (opts.tamper ? "00".repeat(32) : await sha256Hex(v.raw));
    },
    owner: async () => "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
    updatedAt: async (c, i, bn) => (versions(c)[i]?.blockNumber === bn ? { blockTime: T0 + bn * 12 } : null),
  };
}
