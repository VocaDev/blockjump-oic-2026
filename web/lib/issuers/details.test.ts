import { describe, expect, it } from "vitest";
import { isNui, isVerified, readAccreditation } from "./details";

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

  it("accepts only ASCII accreditation text and real dates", () => {
    const badge = { body: "AKK", reference: "DEMO-2024-17", validUntil: "2028-02-29" };
    expect(readAccreditation({ ...badge, extra: "ignored" })).toEqual(badge);
    expect(readAccreditation({ ...badge, body: "Kualifikimé" })).toBeUndefined();
    expect(readAccreditation({ ...badge, reference: "Ref–1" })).toBeUndefined();
    expect(readAccreditation({ ...badge, validUntil: "2027-02-29" })).toBeUndefined();
  });
});
