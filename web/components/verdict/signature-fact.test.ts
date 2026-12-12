import { describe, expect, it } from "vitest";
import type { VerifyOutcome } from "@/lib/verify/types";
import { isTrusted } from "./labels";
import { signatureFact } from "./signature-fact";

const t = (k: string, p: Record<string, unknown> = {}) => `${k}${Object.keys(p).length ? JSON.stringify(p) : ""}`;
const r = (o: Partial<VerifyOutcome>) => ({ verdict: "valid", notes: [], ...o }) as unknown as VerifyOutcome;

describe("fifth fact: signed by the school", () => {
  it("valid → green with key version and fingerprint", () => {
    expect(signatureFact(r({ signature: { state: "valid", keyVersion: 1, fingerprint: "ab12 cd34 ef56 7890", issuerVersion: 1 } }), t))
      .toEqual({ tone: "green", state: "f4.sig.valid", detail: 'f4.sig.valid.d{"v":1,"fp":"ab12 cd34 ef56 7890"}' });
  });
  it("custody is a neutral line in the detail, the same for both holders", () => {
    const s = (custody: "school" | "platform") => signatureFact(r({ signature: { state: "valid", keyVersion: 2, fingerprint: "ab12", custody } }), t);
    expect(s("school")).toMatchObject({ tone: "green", detail: 'f4.sig.valid.d{"v":2,"fp":"ab12"} · custody.school' });
    expect(s("platform")?.detail).toMatch(/· custody\.platform$/);
  });
  it("invalid → red with the reason", () => {
    const f = signatureFact(r({ verdict: "forged", signature: { state: "invalid", keyVersion: 1 }, notes: [{ key: "sig_invalid", params: { n: 1 } }] }), t);
    expect(f).toMatchObject({ tone: "red", state: "f4.sig.invalid", detail: 'note.sig_invalid{"n":1}' });
  });
  it("an invalid or missing signature makes the record untrusted (file and name tiles n/a)", () => {
    expect(isTrusted(r({ verdict: "forged", notes: [{ key: "sig_invalid", params: { n: 1 } }] }))).toBe(false);
    expect(isTrusted(r({ verdict: "forged", notes: [{ key: "sig_missing", params: { n: 2 } }] }))).toBe(false);
  });
  it("legacy unsigned → grey 'not signed', not red", () => {
    expect(signatureFact(r({ signature: { state: "unsigned" } }), t)).toMatchObject({ tone: "grey", state: "f4.sig.unsigned" });
  });
  it("record failed another check, or no certificate → not available", () => {
    expect(signatureFact(r({ verdict: "forged", signature: { state: "valid", keyVersion: 1 }, notes: [{ key: "record_mismatch" }] }), t)).toBeNull();
    expect(signatureFact(r({}), t)).toBeNull();
  });
});
