import { describe, expect, it } from "vitest";
import { DICTS, LANGS, formatDay, translate } from "./dict";

const params = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("i18n (T3)", () => {
  it("sq, en and de have exactly the same keys and the same {params}", () => {
    const keys = Object.keys(DICTS.en).sort();
    for (const l of LANGS) {
      expect(Object.keys(DICTS[l]).sort()).toEqual(keys);
      for (const k of keys) expect(params((DICTS[l] as Record<string, string>)[k]), `${l}:${k}`).toEqual(params((DICTS.en as Record<string, string>)[k]));
    }
  });
  it("no empty strings, and sq/de are really translated (most strings differ from English)", () => {
    for (const l of LANGS) for (const v of Object.values(DICTS[l])) expect(v.trim().length).toBeGreaterThan(0);
    for (const l of ["sq", "de"] as const) {
      const same = Object.keys(DICTS.en).filter((k) => (DICTS[l] as Record<string, string>)[k] === (DICTS.en as Record<string, string>)[k]);
      expect(same.length).toBeLessThan(15);
    }
  });
  it("fills params and falls back to English, then to the key", () => {
    expect(translate("sq", "check.willOpen", { code: "URA-7K2M-9QXD" })).toBe("Do të verifikohet URA-7K2M-9QXD");
    expect(translate("de", "verdict.valid")).toBe("Gültig");
    expect(translate("sq", "no.such.key")).toBe("no.such.key");
  });
  it("UI headlines never say token, mint or blockchain verified (plan, global constraints)", () => {
    for (const l of LANGS)
      for (const [k, v] of Object.entries(DICTS[l]))
        if (k.startsWith("verdict.") || k.startsWith("check.") || k.startsWith("verify.")) expect(v, `${l}:${k}`).not.toMatch(/token|mint|blockchain verified/i);
  });
  it("formats a stated day without a time-zone shift", () => {
    expect(formatDay("en", "2026-12-12")).toMatch(/12 Dec 2026/);
  });
});
