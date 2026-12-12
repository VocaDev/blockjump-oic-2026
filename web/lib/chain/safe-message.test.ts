import { describe, expect, it } from "vitest";
import { safeMessage } from "./safe-message";

describe("safeMessage", () => {
  it("keeps only the first line of a viem-style error and hides URLs, bodies and addresses", () => {
    const raw = new Error('HTTP request failed.\n\nURL: http://chain:8545/\nRequest body: {"method":"eth_call","params":[{"to":"0x5fbdb2315678afecb367f032d93f642f64180aa3"}]}\n\nVersion: viem@2');
    const s = safeMessage(raw);
    expect(s).toBe("HTTP request failed.");
    expect(s).not.toMatch(/chain:8545|eth_call|0x5fbd/);
  });
  it("strips a URL inside the first line and falls back when empty", () => {
    expect(safeMessage(new Error("fetch failed for http://chain:8545/ now"))).toBe("fetch failed for [server] now");
    expect(safeMessage(new Error(""))).toBe("The chain did not answer");
  });
});
