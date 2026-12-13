import { describe, expect, it } from "vitest";
import { applyIssuerChange } from "./change";
import { isNui, isPlainText, isVerified, readAccreditation } from "./details";

describe("issuer details", () => {
  it.each(["810000001", "000000000", "123456789"])("accepts nine digits: %s", (value) => {
    expect(isNui(value)).toBe(true);
  });

  it.each([null, 810000001, "", "81000001", "8100000001", "81000000X", "810000001\n", " 810000001", "８１００００００１"])("rejects invalid NUI: %s", (value) => {
    expect(isNui(value)).toBe(false);
  });

  it("recognizes both verified status values", () => {
    expect(["verified", "accredited", "pending", "suspended", "withdrawn", undefined].map(isVerified))
      .toEqual([true, true, false, false, false, false]);
  });

  it("accepts accreditation text in any alphabet, and only real dates", () => {
    const badge = { body: "AKK", reference: "DEMO-2024-17", validUntil: "2028-02-29" };
    expect(readAccreditation({ ...badge, extra: "ignored" })).toEqual(badge);
    expect(readAccreditation({ ...badge, body: "Kualifikimé" })?.body).toBe("Kualifikimé");
    expect(readAccreditation({ ...badge, reference: "Ref–1" })?.reference).toBe("Ref–1");
    expect(readAccreditation({ ...badge, body: "AKK\nline" })).toBeUndefined();
    expect(readAccreditation({ ...badge, validUntil: "2027-02-29" })).toBeUndefined();
  });
});

describe("plain text fields (reason, accreditation body and reference)", () => {
  it.each(["për shkak të mungesës së dokumenteve", "Straße 12 / Zürich", "AKK-2024/17 (përditësuar)", "Ç ë ö ñ"])("accepts letters of any alphabet: %s", (v) => {
    expect(isPlainText(v, 200)).toBe(true);
  });
  it.each(["", "   ", "line\nbreak", "tab\there", "zero\u200bwidth", "bidi\u202etext", "nul\u0000", "x".repeat(201)])("rejects control, invisible or too long text: %j", (v) => {
    expect(isPlainText(v, 200)).toBe(false);
  });
  it("a suspension reason with Albanian letters is accepted and stored in NFC", () => {
    const decomposed = "per shkak te mungeses se dokumenteve e\u0308"; // e + combining diaeresis
    const next = applyIssuerChange({ status: "verified" }, "810000001", { status: { status: "suspended", effectiveFrom: "2026-12-13", reason: ` Për ${decomposed} ` } }, true);
    expect(next.reason).toBe(`Për ${decomposed}`.normalize("NFC"));
    expect(() => applyIssuerChange({}, "810000001", { status: { status: "suspended", effectiveFrom: "2026-12-13", reason: "bad\nreason" } }, true)).toThrow();
  });
  it("accreditation body and reference may use non-ASCII letters", () => {
    expect(readAccreditation({ body: "Agjencia për Sigurimin e Cilësisë", reference: "AKK-17/përditësuar", validUntil: "2028-02-29" }))
      .toEqual({ body: "Agjencia për Sigurimin e Cilësisë", reference: "AKK-17/përditësuar", validUntil: "2028-02-29" });
    expect(readAccreditation({ body: "AKK\u200b", reference: "R1", validUntil: "2028-02-29" })).toBeUndefined();
  });
});

