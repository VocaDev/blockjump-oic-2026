// The organiser's Registry sometimes fails a TAR write with HTTP 500 "Contract deployment failed" (it read a null
// receipt although the transaction went through). The client retries that, and nothing else.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sha256Hex } from "./canonical";
import { MemoryTarIndex } from "./index-store";

const TAR = "urn:tar:eip155.31337:5fbdb2315678afecb367f032d93f642f64180aa3";
const FLAKY = 'System.Exception: Contract deployment failed, please check that there are enough funds ---> System.NullReferenceException at Compellio.DCAP.SmartContracts.DCAPv2.TARContract.DeployAsync(...) TARContract.cs:line 130';

const chain = { versions: [] as string[] };
vi.mock("@/lib/chain/client", async (orig) => {
  const real = await orig<typeof import("@/lib/chain/client")>();
  return {
    ...real,
    createChainClient: () => ({ getBlockNumber: async () => 100n }),
    totalVersions: async () => chain.versions.length,
    getChecksum: async (_c: unknown, _a: unknown, i: number) => `0x${sha256Hex(chain.versions[i])}`,
    readVersion: async (_c: unknown, _a: unknown, i: number) => ({
      index: i, checksum: `0x${sha256Hex(chain.versions[i])}`, blockNumber: BigInt(200 + i), blockTime: 1_700_000_000 + i,
    }),
  };
});

import { createRegistry } from "./client";
import { RegistryError } from "./errors";

/** What the next POST/PUT calls do, in order. "landed": the chain got the write but the Registry still answered 500. */
type Step = "ok" | "flaky" | "flaky-landed" | "other500" | "bad" | "reset";
let script: Step[] = [];
let writes = 0;
let answerAfterMs = 0; // how long the stub Registry takes to answer a write (fake timers)
beforeEach(() => {
  chain.versions = [];
  script = [];
  writes = 0;
  answerAfterMs = 0;
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method === "POST" || method === "PUT") {
      writes++;
      const step = script.shift() ?? "ok";
      if (answerAfterMs > 0) await new Promise((r) => setTimeout(r, answerAfterMs));
      if (step === "reset") throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNRESET" } });
      if (step === "flaky") return new Response(FLAKY, { status: 500 });
      if (step === "other500") return new Response("System.InvalidOperationException: something else", { status: 500 });
      if (step === "bad") return new Response("bad body", { status: 400 });
      chain.versions.push(String(init!.body)); // ok and flaky-landed: the chain write happened
      if (step === "flaky-landed") return new Response(FLAKY, { status: 500 });
      return new Response(method === "POST" ? JSON.stringify({ id: TAR }) : "{}", { status: 201 });
    }
    const m = /version\/raw\/(.+):(\d+)$/.exec(decodeURIComponent(url));
    return new Response(m ? chain.versions[Number(m[2]) - 1] : "", { status: m ? 200 : 404 });
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); });

const make = (retryDelaysMs?: number[]) => {
  const index = new MemoryTarIndex();
  return { index, reg: createRegistry({ registryUrl: "http://reg", rpcUrl: "http://rpc", index, readBackDelayMs: 0, retryDelaysMs }) };
};
const confirmed = (index: MemoryTarIndex) => [...index.rows.values()].filter((r) => r.readBackOk).map((r) => r.n);

describe("Registry write retries", () => {
  it("POST: 500 'Contract deployment failed' twice, then 201 -> success, with the chain read-back", async () => {
    script = ["flaky", "flaky", "ok"];
    const { reg, index } = make([0, 0, 0]);
    const out = await reg.post({ a: 1 });
    expect(writes).toBe(3);
    expect(out).toMatchObject({ tarId: TAR, version: 1, readBack: true });
    expect(confirmed(index)).toEqual([1]);
    expect(console.warn).toHaveBeenCalledTimes(2);
    expect(String((console.warn as unknown as { mock: { calls: string[][] } }).mock.calls[0][0])).toMatch(/retry 1\/3/);
  });

  it("POST: a plain NullReferenceException 500 is retried too", async () => {
    script = ["flaky", "ok"];
    const { reg } = make([0, 0, 0]);
    await reg.post({ a: 1 });
    expect(writes).toBe(2);
  });

  it("POST: a connection reset before any answer is retried", async () => {
    script = ["reset", "reset", "ok"];
    const { reg } = make([0, 0, 0]);
    await expect(reg.post({ a: 1 })).resolves.toMatchObject({ version: 1 });
    expect(writes).toBe(3);
  });

  it("POST: gives up after 3 retries (4 tries) and reports the Registry's error", async () => {
    script = ["flaky", "flaky", "flaky", "flaky", "ok"];
    const { reg } = make([0, 0, 0]);
    await expect(reg.post({ a: 1 })).rejects.toMatchObject({ code: "registry_error", message: expect.stringContaining("answered 500") });
    expect(writes).toBe(4);
    expect(chain.versions).toHaveLength(0);
  });

  it("POST: no answer on every try -> registry_unreachable after 4 tries", async () => {
    script = ["reset", "reset", "reset", "reset"];
    const { reg } = make([0, 0, 0]);
    await expect(reg.post({ a: 1 })).rejects.toMatchObject({ code: "registry_unreachable" });
    expect(writes).toBe(4);
  });

  it("never retries a 400", async () => {
    script = ["bad", "ok"];
    const { reg } = make([0, 0, 0]);
    await expect(reg.post({ a: 1 })).rejects.toBeInstanceOf(RegistryError);
    expect(writes).toBe(1);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("never retries a 500 with another text", async () => {
    script = ["other500", "ok"];
    const { reg } = make([0, 0, 0]);
    await expect(reg.post({ a: 1 })).rejects.toMatchObject({ code: "registry_error" });
    expect(writes).toBe(1);
  });

  it("waits 3 s, 6 s, 10 s between tries by default", async () => {
    vi.useFakeTimers();
    script = ["flaky", "flaky", "flaky", "ok"];
    const { reg } = make();
    const done = reg.post({ a: 1 });
    done.catch(() => undefined);
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toBe(1);
    await vi.advanceTimersByTimeAsync(2_999); expect(writes).toBe(1);
    await vi.advanceTimersByTimeAsync(1); expect(writes).toBe(2);
    await vi.advanceTimersByTimeAsync(5_999); expect(writes).toBe(2);
    await vi.advanceTimersByTimeAsync(1); expect(writes).toBe(3);
    await vi.advanceTimersByTimeAsync(9_999); expect(writes).toBe(3);
    await vi.advanceTimersByTimeAsync(1); expect(writes).toBe(4);
    await expect(done).resolves.toMatchObject({ version: 1 });
  });

  it("stops retrying when the next pause plus a full request timeout would pass the 60 s budget", async () => {
    vi.useFakeTimers();
    answerAfterMs = 25_000; // each try takes 25 s before it answers 500
    script = ["flaky", "flaky", "flaky", "flaky"];
    const { reg } = make(undefined); // default pauses 3/6/10 s, default 30 s timeout
    const done = reg.post({ a: 1 });
    const result = expect(done).rejects.toMatchObject({ code: "registry_error", message: expect.stringContaining("answered 500") });
    await vi.advanceTimersByTimeAsync(25_000); // try 1 ends at 25 s: 25 + 3 + 30 = 58 s fits, so retry
    await vi.advanceTimersByTimeAsync(3_000 + 25_000); // try 2 ends at 53 s: 53 + 6 + 30 = 89 s does not fit
    await result;
    expect(writes).toBe(2);
    expect(chain.versions).toHaveLength(0);
  });

  it("PUT: a 400 is not retried", async () => {
    const { reg } = make([0, 0, 0]);
    await reg.post({ v: 1 });
    writes = 0;
    script = ["bad", "ok"];
    await expect(reg.put(TAR, { v: 2 })).rejects.toMatchObject({ code: "registry_error" });
    expect(writes).toBe(1);
    expect(chain.versions).toHaveLength(1);
  });

  it("PUT: retries a flaky 500 when the chain did not get the first attempt", async () => {
    const { reg, index } = make([0, 0, 0]);
    await reg.post({ v: 1 });
    script = ["flaky", "ok"];
    const out = await reg.put(TAR, { v: 2 });
    expect(out).toMatchObject({ version: 2, readBack: true });
    expect(chain.versions).toHaveLength(2);
    expect(confirmed(index).sort()).toEqual([1, 2]);
  });

  it("PUT: if the first attempt did land on the chain, it is not written a second time", async () => {
    const { reg } = make([0, 0, 0]);
    await reg.post({ v: 1 });
    writes = 0;
    script = ["flaky-landed", "ok"];
    const out = await reg.put(TAR, { v: 2 });
    expect(writes).toBe(1);
    expect(chain.versions).toHaveLength(2);
    expect(out).toMatchObject({ version: 2, readBack: true });
  });

  it("one write at a time: a second write waits while the first one is retrying", async () => {
    const { reg } = make([0, 0, 0]);
    await reg.post({ v: 1 });
    script = ["flaky", "ok", "ok"];
    const order: string[] = [];
    const first = reg.put(TAR, { v: 2 }).then(() => order.push("first"));
    const second = reg.put(TAR, { v: 3 }).then(() => order.push("second"));
    await Promise.all([first, second]);
    expect(order).toEqual(["first", "second"]);
    expect(chain.versions.map((v) => JSON.parse(v).v)).toEqual([1, 2, 3]);
  });
});
