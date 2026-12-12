import { describe, expect, it } from "vitest";
import { isFileOnly, isTrusted, isUnknown, verdictKey } from "./labels";

describe("file-only headline (review S2)", () => {
  it("a forged verdict whose only note is pdf_no_match gets the file copy; the verdict itself is unchanged", () => {
    const r = { verdict: "forged" as const, notes: [{ key: "pdf_no_match" as const }, { key: "checked_pdf" as const }] };
    expect(isFileOnly(r)).toBe(true);
    expect(verdictKey(r)).toBe("forged_file");
  });
  it("other forged reasons and other verdicts keep their own headline", () => {
    expect(verdictKey({ verdict: "forged", notes: [{ key: "record_incomplete", params: { chain: 3, record: 2 } }] })).toBe("forged");
    expect(verdictKey({ verdict: "valid", notes: [] })).toBe("valid");
  });
});

describe("headlines (N8)", () => {
  it("unknown code has its own headline, a file that belongs to another certificate too", () => {
    const unknown = { verdict: "forged" as const, notes: [{ key: "not_registered" as const }] };
    expect(isUnknown(unknown)).toBe(true);
    expect(verdictKey(unknown)).toBe("not_found");
    const file = { verdict: "forged" as const, notes: [{ key: "pdf_no_match" as const }] };
    expect(verdictKey(file, true)).toBe("forged_other");
    expect(verdictKey(file, false)).toBe("forged_file");
  });
});

describe("isTrusted", () => {
  it("only a record that failed the check is untrusted; a file-only mismatch is not", () => {
    expect(isTrusted({ verdict: "valid", notes: [] })).toBe(true);
    expect(isTrusted({ verdict: "forged", notes: [{ key: "pdf_no_match" }] })).toBe(true);
    expect(isTrusted({ verdict: "forged", notes: [{ key: "record_mismatch", params: { what: "certificate", n: 1 } }] })).toBe(false);
    expect(isTrusted({ verdict: "forged", notes: [{ key: "not_registered" }] })).toBe(false);
  });
});
