import { describe, expect, it } from "vitest";
import { sha256Hex } from "./hash";
import { changeOne, editFileBytes, editRecordText, fakeFile, fakeRecord } from "./fake";

const raw = JSON.stringify({ type: "UraCertificate", code: "URA-AAAA-BBBB", programme: "Inxhinieri Softuerike", issuedOn: "2026-06-05", pdfSha256: "ab".repeat(32) });

describe("try to fake it", () => {
  it("original matches the chain value, the edited copy never does (record)", async () => {
    const expected = await sha256Hex(raw);
    const r = await fakeRecord(raw, "0x" + expected);
    expect(r.original.matches).toBe(true);
    expect(r.edited.matches).toBe(false);
    expect(r.edited.sha256).not.toBe(r.original.sha256);
    expect(r.change).toMatchObject({ kind: "field", field: "programme", from: "Inxhinieri Softuerike" });
  });
  it("edits exactly one letter of the programme and nothing else", () => {
    const { text } = editRecordText(raw);
    const a = JSON.parse(raw), b = JSON.parse(text);
    expect(Object.keys(b)).toEqual(Object.keys(a));
    expect(b.code).toBe(a.code);
    const diff = [...a.programme].filter((c: string, i: number) => c !== b.programme[i]).length;
    expect(diff).toBe(1);
  });
  it("a grade field is raised, a numeric one becomes 10 (or 9 if already 10 or more)", () => {
    expect(editRecordText('{"grade":"8.5"}').text).toBe('{"grade":"10"}');
    expect(editRecordText('{"grade":"10"}').text).toBe('{"grade":"9"}');
  });
  it("still produces a different copy when there is no editable field", async () => {
    const r = await fakeRecord("{}", await sha256Hex("{}"));
    expect(r.original.matches).toBe(true);
    expect(r.edited.matches).toBe(false);
  });
  it("file mode: dropped PDF bytes, one word changed, hash differs", async () => {
    const pdf = new TextEncoder().encode("%PDF-1.7\n(Inxhinieri Softuerike) Tj\n%%EOF");
    const r = await fakeFile(pdf, await sha256Hex(pdf), "Inxhinieri Softuerike");
    expect(r.original.matches).toBe(true);
    expect(r.edited.matches).toBe(false);
    expect(r.change.kind).toBe("field");
  });
  it("file mode without readable text flips one byte and leaves the input untouched", async () => {
    const pdf = Uint8Array.from({ length: 64 }, (_, i) => i);
    const before = Array.from(pdf);
    const e = editFileBytes(pdf, "not in there");
    expect(e.change.kind).toBe("byte");
    expect(Array.from(pdf)).toEqual(before);
    expect(e.bytes.filter((b, i) => b !== pdf[i]).length).toBe(1);
  });
  it("does not mutate its inputs: a verdict object passed around stays equal (the page's real verdict is separate)", async () => {
    const verdict = Object.freeze({ verdict: "valid", pdf: "not_given" });
    const copy = structuredClone(verdict);
    await fakeRecord(raw, await sha256Hex(raw));
    expect(verdict).toEqual(copy);
  });
  it("changeOne always changes the string, for letters, digits, ë and symbols only", () => {
    for (const s of ["Ë", "x", "X", "9", "abc", "123", "###"]) expect(changeOne(s)).not.toBe(s);
  });
});
