import { describe, expect, it } from "vitest";
import { canonicalJson, sha256Hex } from "./canonical";

describe("canonicalJson", () => {
  it("sorts keys recursively and writes no whitespace", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: "x" } })).toBe('{"a":{"c":"x","d":[2,{"y":2,"z":1}]},"b":1}');
  });
  it("escapes non-ASCII so the bytes stay ASCII", () => {
    const s = canonicalJson({ holder: "Arta K\u00ebllezi" });
    expect(s).toBe('{"holder":"Arta K\\u00ebllezi"}');
    expect(/^[\x20-\x7e]*$/.test(s)).toBe(true);
  });
  it("rejects floats and non-serialisable values", () => {
    expect(() => canonicalJson({ g: 9.5 })).toThrow(/integers only/);
    expect(() => canonicalJson({ f: () => 1 })).toThrow();
  });
  it("drops undefined fields, keeps null", () => {
    expect(canonicalJson({ a: undefined, b: null })).toBe('{"b":null}');
  });
  it("is stable: same data in another key order gives the same bytes and hash", () => {
    const a = canonicalJson({ x: 1, y: "z" });
    const b = canonicalJson({ y: "z", x: 1 });
    expect(a).toBe(b);
    expect(sha256Hex(a)).toBe(sha256Hex(b));
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});
