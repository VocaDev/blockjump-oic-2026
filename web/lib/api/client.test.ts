import { describe, expect, it } from "vitest";
import { createApiClient } from "./client";
import type { SignRequest } from "./types";

const req: SignRequest = { needsSignature: true, draftId: "d1", issuerId: "ISS-A", keyVersion: 2, publicKey: "PUB", payload: { code: "URA-AAAA-BBBB" }, expiresAt: "" };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("api client: a school-held key", () => {
  it("on 202 signs the exact payload on this device and sends only the signature", async () => {
    const calls: { url: string; body: unknown }[] = [];
    const fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: typeof init.body === "string" ? JSON.parse(init.body) : init.body });
      return calls.length === 1 ? reply(202, req) : reply(201, { code: "URA-AAAA-BBBB", version: 1 });
    }) as typeof globalThis.fetch;
    const seen: SignRequest[] = [];
    const api = createApiClient({ fetch, signer: async (r) => { seen.push(r); return "SIG"; } });
    expect(await api.issueCert({ holderName: "A", holderDob: "2000-01-01", programme: "P", grade: "9", issuedOn: "2026-12-12" })).toMatchObject({ code: "URA-AAAA-BBBB" });
    expect(seen).toEqual([req]);
    expect(calls[1]).toEqual({ url: "/api/certs/sign", body: { draftId: "d1", issuerSig: "SIG" } });
  });

  it("without the key on this device: a clear error, and nothing is sent", async () => {
    let n = 0;
    const fetch = (async () => (n++ === 0 ? reply(202, req) : reply(201, {}))) as typeof globalThis.fetch;
    const api = createApiClient({ fetch }); // default signer: IndexedDB, which Node does not have
    await expect(api.updateCert("URA-AAAA-BBBB", { action: "revoke", reason: "x" })).rejects.toMatchObject({ code: "key_not_on_device", message: "This school's key is on another device." });
    expect(n).toBe(1);
  });
});
