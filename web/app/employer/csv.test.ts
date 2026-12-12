import { describe, expect, it } from "vitest";
import { csvProblem, dataRows, duplicateCodes, parseCsv, toCsv } from "./csv";

describe("employer CSV (T6)", () => {
  it("parses header, quotes, CRLF, BOM and blank lines", () => {
    const text = '﻿code,holder_name\r\nURA-7K2M-9QXD,"Këllezi, Arta"\r\n\r\nura 3f8p 2lwa,"Besnik ""B"" D."\n';
    expect(parseCsv(text)).toEqual([["code", "holder_name"], ["URA-7K2M-9QXD", "Këllezi, Arta"], ["ura 3f8p 2lwa", 'Besnik "B" D.']]);
    expect(dataRows(text)).toEqual([
      { code: "URA-7K2M-9QXD", holderName: "Këllezi, Arta" },
      { code: "ura 3f8p 2lwa", holderName: 'Besnik "B" D.' },
    ]);
  });
  it("works without a header and with ; as separator", () => {
    expect(dataRows("URA-AAAA-BBBB;Arta")).toEqual([{ code: "URA-AAAA-BBBB", holderName: "Arta" }]);
  });
  it("exports a quoted CSV with a BOM and no formula injection", () => {
    const csv = toCsv([
      { row: 1, code: "URA-7K2M-9QXD", holderName: "Këllezi, Arta", verdict: "valid", nameMatch: true, reasons: [] },
      { row: 2, code: "X", holderName: "=HYPERLINK(1)", verdict: "error", nameMatch: null, reasons: ["missing code", 'bad "x"'] },
    ]);
    expect(csv.startsWith("﻿row,code,holder_name,verdict,name_match,reasons,source,check_type,pdf_result,pdf_sha256\r\n")).toBe(true);
    expect(csv).toContain('1,URA-7K2M-9QXD,"Këllezi, Arta",valid,yes,,,code_reference,,\r\n');
    expect(csv).toContain(`2,X,"'=HYPERLINK(1)",error,,"missing code; bad ""x"""`);
  });
});

describe("CSV without a code column / duplicates (N9, N10)", () => {
  it("a header with no code column is a problem, not a code", () => {
    expect(csvProblem("name,city\nArta,Prishtina\n")).toBe("no_code_column");
    expect(csvProblem("code,holder_name\nURA-7K2M-9QXD,Arta\n")).toBeNull();
    expect(csvProblem("URA-7K2M-9QXD,Arta\n")).toBeNull(); // no header, first row is a code
    expect(csvProblem("")).toBeNull();
  });
  it("lists repeated codes once, whatever the spacing and case", () => {
    expect(duplicateCodes([{ code: "URA-7K2M-9QXD" }, { code: "ura 7k2m 9qxd" }, { code: "ura-7k2m-9qxd" }, { code: "URA-AAAA-BBBB" }])).toEqual(["ura 7k2m 9qxd"]);
  });
});

describe("Albanian column headers", () => {
  it("accepts Kodi / Emri as the code and name columns", () => {
    expect(csvProblem("Kodi,Emri\nURA-7K2M-9QXD,Arta\n")).toBeNull();
    expect(dataRows("Kodi,Emri\nURA-7K2M-9QXD,Arta\n")).toEqual([{ code: "URA-7K2M-9QXD", holderName: "Arta" }]);
  });
});
