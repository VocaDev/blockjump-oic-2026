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
  // Fail fast: a down chain must become an error in ~4 s (viem retries 3x by default). The read-back retries itself.
  return createPublicClient({ transport: http(rpcUrl, { retryCount: 0, timeout: 4_000 }) });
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

/** One version with the block of its `Updated` event (cheaper than readVersions: one log filter). */
export async function readVersion(c: PublicClient, contract: Address, index: number, fromBlock: bigint): Promise<ChainVersion> {
  const logs = await c.getContractEvents({
    address: contract,
    abi: tarAbi,
    eventName: "Updated",
    args: { version: BigInt(index) },
    fromBlock,
  });
  const log = logs[logs.length - 1];
  if (!log) throw new Error(`No Updated event for version ${index} of ${contract}`);
  const block = await c.getBlock({ blockNumber: log.blockNumber });
  return { index, checksum: await getChecksum(c, contract, index), blockNumber: log.blockNumber, blockTime: Number(block.timestamp) };
}
