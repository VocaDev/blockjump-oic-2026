import { describe, expect, it } from "vitest";
import { CSV_EXAMPLE, parseCsv } from "./csv";

describe("parseCsv (F6)", () => {
  it("reads the example", () => {
    const r = parseCsv(CSV_EXAMPLE);
    expect(r.error).toBeUndefined();
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0]).toMatchObject({ row: 2, errors: [], body: { holderName: "Arta K.", grade: "9", issuedOn: "2026-12-12" } });
  });
  it("handles quotes, BOM, CRLF, semicolons and any column order", () => {
    const r = parseCsv('﻿grade;issued_on;holder_name;holder_dob;programme\r\n10;2026-12-12;"Kastrati, Ëndrit";2000-01-01;"First ""Aid"""\r\n');
    expect(r.rows[0].body).toEqual({ holderName: "Kastrati, Ëndrit", holderDob: "2000-01-01", programme: 'First "Aid"', grade: "10", issuedOn: "2026-12-12" });
    expect(r.rows[0].errors).toEqual([]);
  });
  it("reports per-row errors and missing columns", () => {
    expect(parseCsv("name,grade\nA,9").error).toMatch(/Mungojnë kolonat/);
    const r = parseCsv("holder_name,holder_dob,programme,grade,issued_on\n,12.03.2000,P,,2026-12-12");
    expect(r.rows[0].errors).toEqual(["mungon emri", "data e lindjes duhet YYYY-MM-DD", "mungon nota"]);
  });
  it("rejects empty files", () => {
    expect(parseCsv("").error).toBeTruthy();
    expect(parseCsv("holder_name,holder_dob,programme,grade,issued_on\n").error).toMatch(/pa rreshta/);
  });
});
