import { describe, expect, it } from "vitest";
import { CSV_EXAMPLE, parseCsv } from "./csv";

describe("parseCsv (F6)", () => {
  it("reads the example", () => {
    const r = parseCsv(CSV_EXAMPLE, "2026-12-31");
    expect(r.error).toBeUndefined();
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0]).toMatchObject({ row: 2, errors: [], body: { holderName: "Arta K.", grade: "9", issuedOn: "2026-12-10" } });
  });
  it("handles quotes, BOM, CRLF, semicolons and any column order", () => {
    const r = parseCsv('﻿grade;issued_on;holder_name;holder_dob;programme\r\n10;2026-12-12;"Kastrati, Ëndrit";2000-01-01;"First ""Aid"""\r\n', "2026-12-31");
    expect(r.rows[0].body).toEqual({ holderName: "Kastrati, Ëndrit", holderDob: "2000-01-01", programme: 'First "Aid"', grade: "10", issuedOn: "2026-12-12" });
    expect(r.rows[0].errors).toEqual([]);
  });
  it("reports per-row errors and missing columns", () => {
    expect(parseCsv("name,grade\nA,9").error).toMatch(/Mungojnë kolonat/);
    const r = parseCsv("holder_name,holder_dob,programme,grade,issued_on\n,12.03.2000,P,,2026-12-12", "2026-12-31");
    expect(r.rows[0].errors).toEqual(["mungon emri", "data e lindjes duhet YYYY-MM-DD", "mungon nota"]);
  });
  it("refuses issue dates in the future", () => {
    const r = parseCsv("holder_name,holder_dob,programme,grade,issued_on\nEra M.,2002-03-03,P,9,2099-01-01", "2026-12-11");
    expect(r.rows[0].errors).toEqual(["data e lëshimit në të ardhmen"]);
  });
  it("allows an optional last valid day and checks calendar dates and ordering", () => {
    const csv = "expires_on,holder_name,holder_dob,programme,grade,issued_on\n";
    const row = (date: string) => parseCsv(csv + date + ",Era,2002-03-03,P,9,2024-02-29", "2026-12-12").rows[0];
    expect(row("2024-02-29")).toMatchObject({ body: { expiresOn: "2024-02-29" }, errors: [] });
    expect(row("").body.expiresOn).toBeUndefined();
    expect(row("").errors).toEqual([]);
    expect(row("2025-02-29").errors).toHaveLength(1);
    expect(row("2024-02-28").errors).toHaveLength(1);
  });
  it("rejects empty files", () => {
    expect(parseCsv("").error).toBeTruthy();
    expect(parseCsv("holder_name,holder_dob,programme,grade,issued_on\n").error).toMatch(/pa rreshta/);
  });
});
