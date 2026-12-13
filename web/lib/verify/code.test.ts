import { describe, expect, it } from "vitest";
import { CODE_PREFIX, LEGACY_CODE_PREFIX, isCertCode, looksLikeCode, normCode } from "./code";
import { newCode } from "@/lib/certs/tar";
import { personalDataIn } from "@/lib/tar/leaks";
import { referenceCodes } from "@/lib/checks/references";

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

describe("DPM- codes (new) and URA- codes (issued before the rename)", () => {
  it("new certificates get a DPM- code that every check accepts", () => {
    const code = newCode();
    expect(CODE_PREFIX).toBe("DPM");
    expect(code).toMatch(/^DPM-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(isCertCode(code)).toBe(true);
    expect(looksLikeCode(code)).toBe(true);
    expect(normCode(code.toLowerCase().replace(/-/g, " "))).toBe(code);
  });
  it("typing, pasting and URLs work with either prefix, and the prefix is kept", () => {
    expect(normCode("dpm 7k2m 9qxd")).toBe("DPM-7K2M-9QXD");
    expect(normCode("https://diplomark.example/v/dpm-7k2m-9qxd?x=1")).toBe("DPM-7K2M-9QXD");
    expect(normCode("ura 7k2m 9qxd")).toBe("URA-7K2M-9QXD"); // an old code is not rewritten to DPM-
    expect(LEGACY_CODE_PREFIX).toBe("URA");
    expect(isCertCode("URA-7K2M-9QXD")).toBe(true);
    expect(isCertCode("ABC-7K2M-9QXD")).toBe(false);
    expect(looksLikeCode("dpm-7k2m")).toBe(false);
  });
  it("codes are found in document text under both prefixes", () => {
    expect(referenceCodes("see DPM-7K2M-9QXD and https://x.invalid/v/ura-3f8p-2lwa")).toEqual(["DPM-7K2M-9QXD", "URA-3F8P-2LWA"]);
  });
  it("the leak check treats both prefixes as codes, not as leaked text", () => {
    const tar = (code: string) => JSON.stringify({ code });
    expect(personalDataIn(tar("DPM-ARBE-N234"), ["arbe"])).toEqual([]);
    expect(personalDataIn(tar("URA-ARBE-N234"), ["arbe"])).toEqual([]);
    expect(personalDataIn(tar("ABC-ARBE-N234"), ["arbe"]).length).toBe(1);
  });
});

