import { describe, expect, it } from "vitest";
import type { WriteResult } from "@/lib/registry/client";
import { attemptReceipt, getReceipt, recordReceipt, type Kv, type ReceiptDeps } from "./receipt-service";
import { receiptPayload } from "./receipt";

const tarA = "urn:tar:eip155.31337:0x0000000000000000000000000000000000000001";
const payload = receiptPayload({ checkId: "chk-1", orgId: "org-b", at: new Date("2026-12-12T10:00:00Z"), inputText: "code\nURA-1", rows: 1, refs: [{ tarId: tarA, version: 1, verdict: "valid" }] });

function setup(opts: { failTimes?: number; explorerBase?: string } = {}) {
  const store = new Map<string, string>();
  const kv: Kv = { get: async (k) => store.get(k) ?? null, set: async (k, v) => void store.set(k, v) };
  const posts: unknown[] = [];
  let fails = opts.failTimes ?? 0;
  const registry = {
    async post(data: unknown): Promise<WriteResult> {
      if (fails > 0) { fails--; throw new Error("The Registry did not answer\nhttp://secret:6060/x"); }
      posts.push(data);
      const n = posts.length;
      return { tarId: `urn:tar:eip155.31337:0x${String(n).padStart(40, "0")}`, version: 1, sha256: "ab".repeat(32), raw: "{}", blockNumber: 10 + n, blockTime: 1_800_000_000 + n, readBack: true };
    },
  };
  const d: ReceiptDeps = { kv, registry, explorerBase: opts.explorerBase };
  return { d, store, posts };
}

describe("check receipt writing", () => {
  it("writes one UraCheckReceipt (after the profile) and reports TAR id, block time and explorer link", async () => {
    const { d, posts } = setup({ explorerBase: "https://explorer.example/" });
    const r = await recordReceipt(d, payload);
    expect(r).toMatchObject({ state: "recorded", version: 1, blockNumber: 12 });
    expect(r.state === "recorded" && r.explorerUrl).toBe(`https://explorer.example/address/${(r as { tarId: string }).tarId.split(":").pop()}`);
    expect(posts).toHaveLength(2); // profile (once) + receipt
    expect((posts[1] as { type: string }).type).toBe("UraCheckReceipt");
    expect(JSON.stringify(posts[1])).not.toMatch(/URA-1|code/);
  });
  it("a failed write does not throw: the receipt is pending and the plan is kept", async () => {
    const { d, store } = setup({ failTimes: 1 });
    const r = await recordReceipt(d, payload);
    expect(r).toEqual({ state: "pending", message: "The Registry did not answer" }); // no URL leaks into the message
    expect(JSON.parse(store.get("receipt:chk-1")!).payload.checkId).toBe("chk-1");
    expect(await getReceipt(d, "chk-1")).toMatchObject({ state: "pending" });
  });
  it("retry writes the same payload and never twice", async () => {
    const { d, posts } = setup({ failTimes: 1 });
    await recordReceipt(d, payload);
    const again = await attemptReceipt(d, "chk-1");
    expect(again.state).toBe("recorded");
    const receiptPosts = () => posts.filter((p) => (p as { type?: string }).type === "UraCheckReceipt");
    expect(receiptPosts()).toHaveLength(1);
    expect((receiptPosts()[0] as { checkedAt: string }).checkedAt).toBe("2026-12-12T10:00:00.000Z");
    await attemptReceipt(d, "chk-1");
    expect(receiptPosts()).toHaveLength(1);
  });
  it("two clicks at once share one write", async () => {
    const { d, posts } = setup();
    await (await import("./receipt-service")).planReceipt(d, payload);
    const [a, b] = await Promise.all([attemptReceipt(d, "chk-1"), attemptReceipt(d, "chk-1")]);
    expect(a).toEqual(b);
    expect(posts.filter((p) => (p as { type?: string }).type === "UraCheckReceipt")).toHaveLength(1);
  });
  it("a check without a receipt (saved before this feature) has none", async () => {
    const { d } = setup();
    expect(await getReceipt(d, "chk-old")).toBeUndefined();
    expect(await attemptReceipt(d, "chk-old")).toMatchObject({ state: "pending" });
  });
  it("a slow write returns pending after the budget and still lands", async () => {
    const { d, posts } = setup();
    const slow: ReceiptDeps = { ...d, registry: { post: (x) => new Promise((r) => setTimeout(() => r(d.registry.post(x)), 40)) } };
    const r = await recordReceipt(slow, payload, 5);
    expect(r).toMatchObject({ state: "pending" });
    await new Promise((r) => setTimeout(r, 200));
    expect(await getReceipt(slow, "chk-1")).toMatchObject({ state: "recorded" });
    expect(posts.length).toBeGreaterThan(0);
  });
});
