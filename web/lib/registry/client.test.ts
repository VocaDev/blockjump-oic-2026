// S1: an RPC blip after a successful Registry write must not leave our index behind the chain,
// and a PUT must never be written blindly when the chain is ahead of the index.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sha256Hex } from "./canonical";
import { MemoryTarIndex } from "./index-store";

const TAR = "urn:tar:eip155.31337:5fbdb2315678afecb367f032d93f642f64180aa3";

// Fake chain: the Registry "writes" by pushing onto this list. `rpcFailures` makes the next N reads throw.
const readFrom: bigint[] = [];
const chain = { versions: [] as string[], rpcFailures: 0, dieAfterWrite: false };
function rpc() {
  if (chain.rpcFailures > 0) {
    chain.rpcFailures--;
    throw new Error("HTTP request failed.\n\nURL: http://chain:8545/\nRequest body: {\"method\":\"eth_call\"}");
  }
}
vi.mock("@/lib/chain/client", async (orig) => {
  const real = await orig<typeof import("@/lib/chain/client")>();
  return {
    ...real,
    createChainClient: () => ({ getBlockNumber: async () => 100n }),
    totalVersions: async () => (rpc(), chain.versions.length),
    getChecksum: async (_c: unknown, _a: unknown, i: number) => (rpc(), `0x${sha256Hex(chain.versions[i])}`),
    readVersion: async (_c: unknown, _a: unknown, i: number, from?: bigint) => (rpc(), readFrom.push(from ?? -1n), {
      index: i, checksum: `0x${sha256Hex(chain.versions[i])}`, blockNumber: BigInt(200 + i), blockTime: 1_700_000_000 + i,
    }),
  };
});

import { createRegistry } from "./client";

let puts = 0;
beforeEach(() => {
  chain.versions = [];
  chain.rpcFailures = 0;
  chain.dieAfterWrite = false;
  readFrom.length = 0;
  puts = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method === "POST" || method === "PUT") {
      puts++;
      chain.versions.push(String(init!.body)); // the Registry writes to the chain
      if (chain.dieAfterWrite) chain.rpcFailures = 1000; // ...and then the RPC dies
      return new Response(method === "POST" ? JSON.stringify({ id: TAR }) : "{}", { status: 201 });
    }
    const m = /version\/raw\/(.+):(\d+)$/.exec(decodeURIComponent(url));
    return new Response(m ? chain.versions[Number(m[2]) - 1] : "", { status: m ? 200 : 404 });
  });
});
afterEach(() => vi.unstubAllGlobals());

const make = () => {
  const index = new MemoryTarIndex();
  return { index, reg: createRegistry({ registryUrl: "http://reg", rpcUrl: "http://rpc", index, readBackDelayMs: 0 }) };
};
const confirmed = (index: MemoryTarIndex) => [...index.rows.values()].filter((r) => r.readBackOk).map((r) => r.n).sort();

describe("registry read-back retries", () => {
  it("(a) read-back fails twice, then succeeds: the write is a success and the index has it", async () => {
    const { reg, index } = make();
    chain.rpcFailures = 2;
    const w = await reg.post({ a: 1 });
    expect(w.version).toBe(1);
    expect(w.readBack).toBe(true);
    expect(confirmed(index)).toEqual([1]);
    expect(puts).toBe(1);
  });

  it("(b) read-back never succeeds: an error, and nothing is marked confirmed", async () => {
    const { reg, index } = make();
    chain.rpcFailures = 1000;
    const err = await reg.post({ a: 1 }).catch((e) => e);
    expect(err).toMatchObject({ code: "chain_unreachable" });
    expect(err.message).not.toMatch(/chain:8545|eth_call|Request body/); // no internal URL or request body for the user
    expect(confirmed(index)).toEqual([]);
  });
});

describe("registry PUT when the chain is ahead of our index", () => {
  it("(c) reconciles the index from the Registry bytes, refuses the PUT, and the record has no gap", async () => {
    const { reg, index } = make();
    await reg.post({ s: "active" }); // v1 confirmed
    // v2 is written, then the RPC dies for the whole read-back: the write happened, our index does not know
    chain.dieAfterWrite = true;
    await expect(reg.put(TAR, { s: "revoked" })).rejects.toMatchObject({ code: "chain_unreachable" });
    chain.rpcFailures = 0;
    chain.dieAfterWrite = false;
    expect(chain.versions).toHaveLength(2);
    expect(confirmed(index)).toEqual([1]);

    // the retry: must not write a third version blindly
    const before = puts;
    await expect(reg.put(TAR, { s: "revoked", again: true })).rejects.toMatchObject({ code: "chain_ahead_of_index" });
    expect(puts).toBe(before); // no second write
    expect(chain.versions).toHaveLength(2);
    // v2 is now in the index, with the chain's block number: nothing for the verifier to call "incomplete"
    expect(confirmed(index)).toEqual([1, 2]);
    const v2 = index.rows.get(`${TAR}#2`)!;
    expect(v2.raw).toBe(chain.versions[1]);
    expect(v2.blockNumber).toBe(201);
    expect(v2.sha256).toBe(sha256Hex(chain.versions[1]));

    // and the next PUT, from the now-consistent index, works as version 3
    const w = await reg.put(TAR, { s: "active", fixed: true });
    expect(w.version).toBe(3);
    expect(confirmed(index)).toEqual([1, 2, 3]);
  });

  it("refuses without writing when the Registry bytes do not match the chain checksum", async () => {
    const { reg, index } = make();
    await reg.post({ s: "active" });
    chain.versions.push("{\"tampered\":1}"); // chain has v2; the Registry serves other bytes for it
    const real = globalThis.fetch;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
      /version\/raw\/.+:2$/.test(decodeURIComponent(String(url))) ? new Response("{\"other\":1}", { status: 200 }) : real(url, init));
    await expect(reg.put(TAR, { s: "revoked" })).rejects.toMatchObject({ code: "chain_ahead_of_index" });
    expect(confirmed(index)).toEqual([1]);
    expect(puts).toBe(1);
  });

  it("the sync message does not claim nothing was written, and the sync starts from the last known block, not block 0", async () => {
    const { reg, index } = make();
    await reg.post({ s: "active" });
    chain.dieAfterWrite = true;
    await reg.put(TAR, { s: "revoked" }).catch(() => undefined);
    chain.rpcFailures = 0;
    chain.dieAfterWrite = false;
    const err = await reg.put(TAR, { s: "again" }).catch((e) => e);
    expect(err.code).toBe("chain_ahead_of_index");
    expect(err.message).not.toMatch(/nothing was written/i);
    expect(err.message).toMatch(/synced/);
    expect(confirmed(index)).toEqual([1, 2]);
    expect(readFrom).toContain(200n); // v1's block: the search for v2 starts there
    expect(readFrom).not.toContain(0n);
  });

  it("our record ahead of a lagging chain answer is refused with a plain message, nothing repaired, nothing written", async () => {
    const { reg, index } = make();
    await reg.post({ s: "active" });
    await reg.put(TAR, { s: "revoked" });
    chain.versions.pop(); // the RPC now shows only v1
    const before = puts;
    const err = await reg.put(TAR, { s: "x" }).catch((e) => e);
    expect(err).toMatchObject({ code: "chain_ahead_of_index" });
    expect(err.message).toMatch(/ahead of the chain/);
    expect(puts).toBe(before);
    expect(confirmed(index)).toEqual([1, 2]);
  });
});
