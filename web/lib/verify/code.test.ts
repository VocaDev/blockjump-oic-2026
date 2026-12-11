import { describe, expect, it } from "vitest";
import { looksLikeCode, normCode } from "./code";

describe("normCode (T3, review focus 3)", () => {
  it("resolves lowercase with spaces", () => {
    expect(normCode("ura 7k2m 9qxd")).toBe("URA-7K2M-9QXD");
  });
  it("accepts dashes, no separators, extra spaces and a pasted URL", () => {
    expect(normCode("URA-7K2M-9QXD")).toBe("URA-7K2M-9QXD");
    expect(normCode("ura7k2m9qxd")).toBe("URA-7K2M-9QXD");
    expect(normCode("  ura – 7k2m · 9qxd ")).toBe("URA-7K2M-9QXD");
    expect(normCode("https://ura.example/v/URA-7K2M-9QXD?x=1")).toBe("URA-7K2M-9QXD");
    expect(normCode("http://localhost:3000/v/ura%207k2m%209qxd")).toBe("URA-7K2M-9QXD");
  });
  it("keeps demo codes", () => {
    expect(normCode("mock-valid")).toBe("MOCK-VALID");
    expect(normCode("mock notacc")).toBe("MOCK-NOTACC");
  });
  it("tells codes from noise", () => {
    expect(looksLikeCode("ura 7k2m 9qxd")).toBe(true);
    expect(looksLikeCode("URA-7K2M")).toBe(false);
    expect(looksLikeCode("hello")).toBe(false);
  });
});
