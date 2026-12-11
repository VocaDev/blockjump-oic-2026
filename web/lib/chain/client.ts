// Read-only chain access for the TAR contracts (A2). No private key here: writes go through the Registry.
import { createPublicClient, http, type Address, type Hex, type PublicClient } from "viem";
import { tarAbi } from "./abi";

export type ChainVersion = {
  /** chain index, starts at 0 (Registry version = index + 1) */
  index: number;
  checksum: Hex;
  blockNumber: bigint;
  /** unix seconds, block time of the `Updated` event */
  blockTime: number;
};

/** `urn:tar:eip155.<chainId>:<address without 0x>` -> contract address and chain id */
export function parseTarId(id: string): { chainId: number; contract: Address } {
  const m = /^urn:tar:eip155\.(\d+):(?:0x)?([0-9a-fA-F]{40})$/.exec(id);
  if (!m) throw new Error(`Not a TAR id: ${id}`);
  return { chainId: Number(m[1]), contract: `0x${m[2]}` as Address };
}

export function createChainClient(rpcUrl: string): PublicClient {
  return createPublicClient({ transport: http(rpcUrl) });
}

export async function totalVersions(c: PublicClient, contract: Address): Promise<number> {
  return Number(await c.readContract({ address: contract, abi: tarAbi, functionName: "totalVersions" }));
}

export async function getChecksum(c: PublicClient, contract: Address, index: number): Promise<Hex> {
  return c.readContract({ address: contract, abi: tarAbi, functionName: "getChecksum", args: [BigInt(index)] });
}

/** All versions with the block time of their `Updated` event. */
export async function readVersions(c: PublicClient, contract: Address): Promise<ChainVersion[]> {
  const n = await totalVersions(c, contract);
  const logs = await c.getContractEvents({ address: contract, abi: tarAbi, eventName: "Updated", fromBlock: 0n });
  const out: ChainVersion[] = [];
  for (let i = 0; i < n; i++) {
    const log = logs.find((l) => l.args.version === BigInt(i));
    if (!log) throw new Error(`No Updated event for version ${i} of ${contract}`);
    const block = await c.getBlock({ blockNumber: log.blockNumber });
    out.push({ index: i, checksum: await getChecksum(c, contract, i), blockNumber: log.blockNumber, blockTime: Number(block.timestamp) });
  }
  return out;
}
