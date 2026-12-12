import { describe, expect, it } from "vitest";
import { isDate, isFutureDate } from "./dates";

describe("isFutureDate (S8)", () => {
  const now = new Date("2026-12-12T23:30:00Z");
  it("accepts today, the past, and tomorrow (timezone slack)", () => {
    for (const d of ["2026-12-12", "2026-12-13", "2025-01-01"]) expect(isFutureDate(d, now)).toBe(false);
  });
  it("rejects anything later", () => {
    for (const d of ["2026-12-14", "2099-01-01"]) expect(isFutureDate(d, now)).toBe(true);
    expect(isDate("2099-01-01")).toBe(true); // a real date, only the future check refuses it
  });
});
