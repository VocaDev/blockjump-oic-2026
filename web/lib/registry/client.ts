// Registry client (A4): POST/PUT/GET against the Compellio Registry, one write at a time,
// and after EVERY write a read-back from the chain. A 201 alone is never success:
// DCAP.Web v0.0.9 can answer 201 for a PUT whose chain write failed.
import type { Hex, PublicClient } from "viem";
import { createChainClient, getChecksum, parseTarId, readVersion, totalVersions } from "@/lib/chain/client";
import { canonicalJson, sha256Hex } from "./canonical";
import { safeMessage } from "@/lib/chain/safe-message";
import { RegistryError } from "./errors";
import { MemoryTarIndex, type TarIndex } from "./index-store";

export type RegistryConfig = {
  /** e.g. http://localhost:6060 */
  registryUrl: string;
  /** e.g. http://localhost:8545 */
  rpcUrl: string;
  index?: TarIndex;
  timeoutMs?: number;
  /** first pause between read-back attempts (doubles each time); tests use 0 */
  readBackDelayMs?: number;
  /** pauses before each retry of a write the Registry failed to deploy (default 3 s, 6 s, 10 s); tests use [0, 0, 0] */
  retryDelaysMs?: number[];
  /** overall time one write may spend on tries and pauses (default 60 s, under a 100 s proxy limit); tests can raise it */
  retryBudgetMs?: number;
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
const READ_BACK_ATTEMPTS = 5;
/** A user never waits longer than this for the read-back to settle (each chain call is ~4 s at worst). */
const READ_BACK_BUDGET_MS = 9_000;
/**
 * The Registry deploys one contract per new TAR and sometimes reads a null receipt before the node has it:
 * HTTP 500 "Contract deployment failed ..." / NullReferenceException, although the transaction went through.
 * It stores nothing on that failure, so trying again is a clean new deployment (an orphan contract is harmless).
 */
const FLAKY_DEPLOY = /Contract deployment failed|NullReferenceException/;
const DEFAULT_RETRY_DELAYS_MS = [3_000, 6_000, 10_000];
const DEFAULT_RETRY_BUDGET_MS = 60_000;
const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export function createRegistry(cfg: RegistryConfig) {
  const base = cfg.registryUrl.replace(/\/+$/, "");
  const timeout = cfg.timeoutMs ?? 30_000;
  const backoff = cfg.readBackDelayMs ?? 250;
  const index = cfg.index ?? new MemoryTarIndex();
  const retryDelays = cfg.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS;
  const retryBudget = cfg.retryBudgetMs ?? DEFAULT_RETRY_BUDGET_MS;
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
      console.error("Registry request failed", method, path, e);
      throw new RegistryError("registry_unreachable", `The Registry did not answer (${safeMessage(e)})`);
    }
  }

  /**
   * POST/PUT with retries for the Registry's flaky contract deployment (500 with the texts above) and for no
   * answer at all (timeout, connection reset). Never retries a 4xx or any other 500 text. Runs inside the write
   * queue, so it is still one write at a time, and the caller still does the chain read-back afterwards.
   * A retry is not started if its pause plus one full request timeout could run past the overall budget
   * (60 s): a hanging Registry then fails after one timeout instead of after 4 timeouts and all the pauses.
   * `alreadyApplied` (PUT): before a retry, ask the chain whether the first attempt did land, so a version is never written twice.
   */
  async function writeWithRetry(method: "POST" | "PUT", path: string, body: string, alreadyApplied?: () => Promise<boolean>) {
    const started = Date.now();
    for (let attempt = 0; ; attempt++) {
      let last: { status: number; text: string } | RegistryError;
      let why: string;
      try {
        const res = await http(method, path, body);
        if (res.status !== 500 || !FLAKY_DEPLOY.test(res.text)) return res;
        last = res;
        why = "the Registry could not confirm the contract deployment (HTTP 500)";
      } catch (e) {
        if (!(e instanceof RegistryError) || e.code !== "registry_unreachable") throw e;
        last = e;
        why = "no answer from the Registry";
      }
      if (attempt >= retryDelays.length || Date.now() - started + retryDelays[attempt] + timeout > retryBudget) {
        if (last instanceof RegistryError) throw last;
        return last;
      }
      console.warn(`Registry ${method} retry ${attempt + 1}/${retryDelays.length} in ${retryDelays[attempt] / 1000} s: ${why}`);
      await sleep(retryDelays[attempt]);
      if (alreadyApplied && (await alreadyApplied())) return { status: 201, text: "{}" }; // it landed; the read-back below checks it
    }
  }

  /** The read-back: chain version count and checksum must match what we sent. */
  async function writeStartBlock(): Promise<bigint> {
    try {
      return await chain.getBlockNumber({ cacheTime: 0 });
    } catch (e) {
      console.error("chain head read failed", e);
      throw new RegistryError("chain_unreachable", `The chain did not answer, so nothing was written (${safeMessage(e)})`);
    }
  }

  /** One read-back attempt. `retry` marks a failure that may just be the chain not caught up yet. */
  async function readBackOnce(tarId: string, expectedVersion: number, raw: string, fromBlock: bigint): Promise<WriteResult> {
    const sha = sha256Hex(raw);
    const { contract } = parseTarId(tarId);
    const total = await totalVersions(chain, contract);
    if (total < expectedVersion) throw Object.assign(new Error(`Chain has ${total} version(s) of ${tarId}, expected ${expectedVersion}: the chain write did not happen`), { retry: true });
    if (total !== expectedVersion)
      throw new RegistryError("read_back_failed", `Chain has ${total} version(s) of ${tarId}, expected ${expectedVersion}`);
    const v = await readVersion(chain, contract, expectedVersion - 1, fromBlock);
    if (v.checksum.toLowerCase() !== (`0x${sha}` as Hex))
      throw new RegistryError("read_back_failed", `Chain checksum of ${tarId} v${expectedVersion} does not match the bytes we sent`);
    const served = await http("GET", `${API}/version/raw/${encodeURIComponent(`${tarId}:${expectedVersion}`)}`);
    if (served.status !== 200 || served.text !== raw)
      throw new RegistryError("read_back_failed", `Registry does not serve back the bytes we sent for ${tarId} v${expectedVersion}`);
    return { tarId, version: expectedVersion, sha256: sha, raw, blockNumber: Number(v.blockNumber), blockTime: v.blockTime, readBack: true };
  }

  /**
   * The read-back: chain version count and checksum must match what we sent. An RPC blip or a slow block
   * is retried with a short backoff; a wrong checksum or wrong bytes fail at once. If it never succeeds
   * nothing is recorded: the next PUT notices the chain is ahead of our index (reconcile) and refuses.
   */
  async function readBack(tarId: string, expectedVersion: number, raw: string, fromBlock: bigint): Promise<WriteResult> {
    const sha = sha256Hex(raw);
    let last: Error = new Error("no attempt");
    const started = Date.now();
    for (let i = 0; i < READ_BACK_ATTEMPTS; i++) {
      if (i > 0) {
        const pause = backoff * 2 ** (i - 1);
        if (Date.now() - started + pause > READ_BACK_BUDGET_MS) break;
        await sleep(pause);
      }
      try {
        const out = await readBackOnce(tarId, expectedVersion, raw, fromBlock);
        await index.record({ tarId, n: expectedVersion, raw, sha256: sha, blockNumber: out.blockNumber, readBackOk: true });
        return out;
      } catch (e) {
        if (e instanceof RegistryError) {
          await index.record({ tarId, n: expectedVersion, raw, sha256: sha, blockNumber: null, readBackOk: false }).catch(() => undefined);
          throw e;
        }
        last = e as Error;
      }
    }
    if ((last as { retry?: boolean }).retry) {
      // the chain answered every time and never showed our version: the 201 was not a write (DCAP.Web v0.0.9)
      await index.record({ tarId, n: expectedVersion, raw, sha256: sha, blockNumber: null, readBackOk: false }).catch(() => undefined);
      throw new RegistryError("read_back_failed", last.message);
    }
    console.error("read-back failed", tarId, last);
    throw new RegistryError("chain_unreachable", `The chain did not answer for the read-back; the write may have happened and is checked before the next write (${safeMessage(last)})`);
  }

  /**
   * Chain ahead of our index (an earlier write whose read-back never finished): copy the missing versions
   * from the Registry, each one checked against the chain checksum, then refuse the write so the caller
   * looks at the real state first. Never writes a second time blindly.
   */
  async function reconcile(tarId: string, contract: `0x${string}`, onChain: number): Promise<void> {
    const rows = (await index.versions(tarId)).filter((r) => r.readBackOk && r.blockNumber !== null);
    const have = new Set(rows.map((r) => r.n));
    const missing: number[] = [];
    for (let n = 1; n <= onChain; n++) if (!have.has(n)) missing.push(n);
    if (missing.length === 0 && have.size === onChain) return;
    if (missing.length === 0)
      // our record is AHEAD of what this RPC shows (a lagging node): nothing to repair, just retry later
      throw new RegistryError("chain_ahead_of_index", `Our record of ${tarId} is ahead of the chain answer (${have.size} vs ${onChain} version(s)). Nothing was changed; try again in a moment.`);
    try {
      for (const n of missing) {
        const raw = await http("GET", `${API}/version/raw/${encodeURIComponent(`${tarId}:${n}`)}`);
        if (raw.status !== 200) throw new Error(`Registry answered ${raw.status} for v${n}`);
        const sha = sha256Hex(raw.text);
        // search only from the last version we already have confirmed, not from block 0
        const from = rows.filter((r) => r.n < n).reduce((m, r) => Math.max(m, r.blockNumber as number), 0);
        const v = await readVersion(chain, contract, n - 1, BigInt(from));
        if (v.checksum.toLowerCase() !== (`0x${sha}` as Hex) || (await getChecksum(chain, contract, n - 1)).toLowerCase() !== v.checksum.toLowerCase())
          throw new Error(`the Registry's bytes for v${n} do not match the chain checksum`);
        const row = { tarId, n, raw: raw.text, sha256: sha, blockNumber: Number(v.blockNumber), readBackOk: true };
        await index.record(row);
        rows.push(row);
      }
    } catch (e) {
      throw new RegistryError("chain_ahead_of_index", `An earlier change to this record is already on the chain but our copy is behind, and syncing it failed (${safeMessage(e)}). Try again in a moment.`);
    }
    throw new RegistryError("chain_ahead_of_index", `An earlier change to this record (up to version ${onChain}) was already on the chain; our copy is now synced. Check the current status, then try again.`);
  }

  return {
    /** Create a TAR (version 1). */
    async post(data: unknown): Promise<WriteResult> {
      const raw = canonicalJson(data); // throws before anything is sent (floats, odd values)
      return enqueue(async () => {
        const fromBlock = await writeStartBlock();
        const res = await writeWithRetry("POST", API, raw);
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
          console.error("totalVersions failed before write", e);
          throw new RegistryError("chain_unreachable", `The chain did not answer, so nothing was written (${safeMessage(e)})`);
        }
        await reconcile(tarId, contract, before);
        const fromBlock = await writeStartBlock();
        const res = await writeWithRetry("PUT", `${API}/${encodeURIComponent(tarId)}`, raw, async () => {
          try {
            return (await totalVersions(chain, contract)) > before;
          } catch (e) {
            throw new RegistryError("chain_unreachable", `The chain did not answer, so the write was not repeated (${safeMessage(e)})`);
          }
        });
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
