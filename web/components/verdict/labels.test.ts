import { describe, expect, it } from "vitest";
import { isFileOnly, verdictKey } from "./labels";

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
