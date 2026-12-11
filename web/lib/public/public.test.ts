import { afterEach, describe, expect, it, vi } from "vitest";
import { INDEX_FORMAT, parsePublicIndex, recordFromIndex, type PublicIndex } from "./index-format";
import { _clearStaticCache, staticPublicRecord } from "./static-source";

const index: PublicIndex = {
  format: INDEX_FORMAT,
  chainId: 31337,
  rpcUrl: "http://localhost:8545",
  records: {
    "URA-AAAA-BBBB": {
      cert: { tarId: "urn:tar:eip155.31337:0x1111111111111111111111111111111111111111", versions: [{ n: 1, raw: '{"a":1}', blockNumber: 5 }] },
      issuer: { tarId: "urn:tar:eip155.31337:0x2222222222222222222222222222222222222222", name: "Demo College A", versions: [{ n: 1, raw: '{"b":2}', blockNumber: 3 }] },
    },
  },
};

afterEach(() => { vi.unstubAllGlobals(); _clearStaticCache(); });

describe("public index format", () => {
  it("round-trips a record and omits explorerBase when unset", () => {
    const r = recordFromIndex(parsePublicIndex(JSON.parse(JSON.stringify(index))), "URA-AAAA-BBBB")!;
    expect(r).toMatchObject({ code: "URA-AAAA-BBBB", chainId: 31337, rpcUrl: "http://localhost:8545" });
    expect(r).not.toHaveProperty("explorerBase");
    expect(r.cert.versions[0].raw).toBe('{"a":1}');
  });
  it("unknown code is null, also for prototype names", () => {
    const i = parsePublicIndex(index);
    expect(recordFromIndex(i, "URA-ZZZZ-ZZZZ")).toBeNull();
    expect(recordFromIndex(i, "constructor")).toBeNull();
    expect(recordFromIndex(i, "__proto__")).toBeNull();
  });
  it("rejects a file that is not an index, instead of treating it as empty", () => {
    for (const bad of [null, {}, { format: "other" }, { ...index, records: { X: { cert: {}, issuer: {} } } }, { ...index, chainId: "31337" }])
      expect(() => parsePublicIndex(bad)).toThrow();
  });
});

describe("static source", () => {
  it("reads the index from the site's own origin and caches it", async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(index), { status: 200 }));
    vi.stubGlobal("fetch", f);
    expect((await staticPublicRecord("https://verify.example", "URA-AAAA-BBBB"))?.code).toBe("URA-AAAA-BBBB");
    expect(await staticPublicRecord("https://verify.example", "URA-ZZZZ-ZZZZ")).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
    expect(f).toHaveBeenCalledWith("https://verify.example/public-index.json", expect.anything());
  });
  it("a missing or broken index is an error, not 'no record'", async () => {
    vi.stubGlobal("fetch", async () => new Response("nope", { status: 404 }));
    await expect(staticPublicRecord("https://verify.example", "URA-AAAA-BBBB")).rejects.toThrow(/not available/);
    _clearStaticCache();
    vi.stubGlobal("fetch", async () => new Response('{"hello":1}', { status: 200 }));
    await expect(staticPublicRecord("https://verify.example", "URA-AAAA-BBBB")).rejects.toThrow(/Not a/);
  });
});
