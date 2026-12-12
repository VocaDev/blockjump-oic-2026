// Registry client (A4): POST/PUT/GET against the Compellio Registry, one write at a time,
// and after EVERY write a read-back from the chain. A 201 alone is never success:
// DCAP.Web v0.0.9 can answer 201 for a PUT whose chain write failed.
import type { Hex, PublicClient } from "viem";
import { createChainClient, parseTarId, readVersion, totalVersions } from "@/lib/chain/client";
import { canonicalJson, sha256Hex } from "./canonical";
import { RegistryError } from "./errors";
import { MemoryTarIndex, type TarIndex } from "./index-store";

export type RegistryConfig = {
  /** e.g. http://localhost:6060 */
  registryUrl: string;
  /** e.g. http://localhost:8545 */
  rpcUrl: string;
  index?: TarIndex;
  timeoutMs?: number;
};

export type WriteResult = {
  tarId: string;
  /** Registry numbering, starts at 1 */
  version: number;
  /** hex, no 0x; equals SHA-256 of `raw` */
  sha256: string;
  /** exactly the bytes we sent and the chain hashed */
  raw: string;
  blockNumber: number;
  /** unix seconds, block time of the Updated event */
  blockTime: number;
  readBack: true;
};

const API = "/api/v1/TAR";

export function createRegistry(cfg: RegistryConfig) {
  const base = cfg.registryUrl.replace(/\/+$/, "");
  const timeout = cfg.timeoutMs ?? 30_000;
  const index = cfg.index ?? new MemoryTarIndex();
  const chain: PublicClient = createChainClient(cfg.rpcUrl);

  // One Registry write at a time. A failed write never blocks the next one.
  let tail: Promise<unknown> = Promise.resolve();
  function enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = tail.then(job, job);
    tail = run.catch(() => undefined);
    return run;
  }

  async function http(method: string, path: string, body?: string): Promise<{ status: number; text: string }> {
    try {
      const res = await fetch(base + path, {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body,
        signal: AbortSignal.timeout(timeout),
      });
      return { status: res.status, text: await res.text() };
    } catch (e) {
      throw new RegistryError("registry_unreachable", `Registry not reachable at ${base}: ${(e as Error).message}`);
    }
  }

  /** The read-back: chain version count and checksum must match what we sent. */
  async function writeStartBlock(): Promise<bigint> {
    try {
      return await chain.getBlockNumber({ cacheTime: 0 });
    } catch (e) {
      throw new RegistryError("chain_unreachable", `Could not read the chain head before writing: ${(e as Error).message}`);
    }
  }

  async function readBack(tarId: string, expectedVersion: number, raw: string, fromBlock: bigint): Promise<WriteResult> {
    const sha = sha256Hex(raw);
    const { contract } = parseTarId(tarId);
    try {
      const total = await totalVersions(chain, contract);
      if (total !== expectedVersion)
        throw new RegistryError("read_back_failed", `Chain has ${total} version(s) of ${tarId}, expected ${expectedVersion}: the chain write did not happen`);
      const v = await readVersion(chain, contract, expectedVersion - 1, fromBlock);
      if (v.checksum.toLowerCase() !== (`0x${sha}` as Hex))
        throw new RegistryError("read_back_failed", `Chain checksum of ${tarId} v${expectedVersion} does not match the bytes we sent`);
      const served = await http("GET", `${API}/version/raw/${encodeURIComponent(`${tarId}:${expectedVersion}`)}`);
      if (served.status !== 200 || served.text !== raw)
        throw new RegistryError("read_back_failed", `Registry does not serve back the bytes we sent for ${tarId} v${expectedVersion}`);
      const out: WriteResult = { tarId, version: expectedVersion, sha256: sha, raw, blockNumber: Number(v.blockNumber), blockTime: v.blockTime, readBack: true };
      await index.record({ tarId, n: expectedVersion, raw, sha256: sha, blockNumber: out.blockNumber, readBackOk: true });
      return out;
    } catch (e) {
      if (e instanceof RegistryError) {
        if (e.code === "read_back_failed") await index.record({ tarId, n: expectedVersion, raw, sha256: sha, blockNumber: null, readBackOk: false }).catch(() => undefined);
        throw e;
      }
      throw new RegistryError("chain_unreachable", `Could not read ${tarId} back from the chain: ${(e as Error).message}`);
    }
  }

  return {
    /** Create a TAR (version 1). */
    async post(data: unknown): Promise<WriteResult> {
      const raw = canonicalJson(data); // throws before anything is sent (floats, odd values)
      return enqueue(async () => {
        const fromBlock = await writeStartBlock();
        const res = await http("POST", API, raw);
        if (res.status !== 201) throw new RegistryError("registry_error", `Registry POST answered ${res.status}: ${res.text.slice(0, 200)}`);
        const tarId = (JSON.parse(res.text) as { id: string }).id;
        return readBack(tarId, 1, raw, fromBlock);
      });
    },

    /** Add a version to a TAR. The next version number comes from the chain, not from the Registry. */
    async put(tarId: string, data: unknown): Promise<WriteResult> {
      const raw = canonicalJson(data);
      return enqueue(async () => {
        const { contract } = parseTarId(tarId);
        let before: number;
        try {
          before = await totalVersions(chain, contract);
        } catch (e) {
          throw new RegistryError("chain_unreachable", `Chain not reachable before the write: ${(e as Error).message}`);
        }
        const fromBlock = await writeStartBlock();
        const res = await http("PUT", `${API}/${encodeURIComponent(tarId)}`, raw);
        if (res.status !== 201) throw new RegistryError("registry_error", `Registry PUT answered ${res.status}: ${res.text.slice(0, 200)}`);
        return readBack(tarId, before + 1, raw, fromBlock);
      });
    },

    /** Exact bytes of one version, as the Registry serves them. */
    async getRaw(tarId: string, n: number): Promise<string> {
      const res = await http("GET", `${API}/version/raw/${encodeURIComponent(`${tarId}:${n}`)}`);
      if (res.status !== 200) throw new RegistryError("registry_error", `Registry GET v${n} answered ${res.status}`);
      return res.text;
    },

    index,
  };
}

export type Registry = ReturnType<typeof createRegistry>;

export function registryUrlFromEnv() {
  return process.env.REGISTRY_URL || (process.env.REGISTRY_HOSTPORT ? `http://${process.env.REGISTRY_HOSTPORT}` : "http://localhost:6060");
}

/** Registry from the environment (REGISTRY_URL, NEXT_PUBLIC_RPC_URL), as used by the route handlers. */
export function registryFromEnv(index?: TarIndex): Registry {
  return createRegistry({
    registryUrl: registryUrlFromEnv(),
    rpcUrl: process.env.RPC_URL ?? process.env.NEXT_PUBLIC_RPC_URL ?? "http://localhost:8545",
    index,
  });
}
