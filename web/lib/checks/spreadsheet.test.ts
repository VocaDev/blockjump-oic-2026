import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { DOMParser as XmlParser } from "@xmldom/xmldom";
import { strToU8, zipSync } from "fflate";
import { workbookCsv } from "./office";
import { xlsxBytes } from "./xlsx-write";
import { CSV_EXAMPLE, EXAMPLE_ROWS, parseCsv } from "@/app/issuer/bulk/csv";
import { MAPPING_EXAMPLE, MAPPING_ROWS, parseMapping } from "@/app/issuer/bulk/existing";
import { tableText } from "@/app/issuer/bulk/read-table";

beforeAll(() => vi.stubGlobal("DOMParser", XmlParser));
afterAll(() => vi.unstubAllGlobals());

const file = (name: string, bytes: Uint8Array | string) => new File([bytes as BlockPart], name);
type BlockPart = BlobPart;

describe("class import from an Excel file", () => {
  it("the example workbook we offer reads back as the same table as the CSV example", () => {
    // an empty last cell may be left out of the text; the parsers read the same rows either way
    expect(parseCsv(workbookCsv(xlsxBytes(EXAMPLE_ROWS)), "2026-12-31")).toEqual(parseCsv(CSV_EXAMPLE, "2026-12-31"));
    expect(workbookCsv(xlsxBytes(MAPPING_ROWS))).toBe(MAPPING_EXAMPLE);
  });
  it("an .xlsx and a .csv with the same rows give the same preview", async () => {
    const fromXlsx = parseCsv(await tableText(file("class.xlsx", xlsxBytes(EXAMPLE_ROWS))), "2026-12-31");
    const fromCsv = parseCsv(await tableText(file("class.csv", CSV_EXAMPLE)), "2026-12-31");
    expect(fromXlsx.error).toBeUndefined();
    expect(fromXlsx.rows).toHaveLength(2);
    expect(fromXlsx).toEqual(fromCsv);
  });
  it("cells with commas, quotes and accents survive", () => {
    const rows = [["holder_name", "holder_dob", "programme", "grade", "issued_on"], ['Ç. "Arta", K.', "2001-04-12", "Programi, niveli 4", "9", "2026-12-10"]];
    const r = parseCsv(workbookCsv(xlsxBytes(rows)), "2026-12-31");
    expect(r.rows[0].body).toMatchObject({ holderName: 'Ç. "Arta", K.', programme: "Programi, niveli 4" });
    expect(r.rows[0].errors).toEqual([]);
  });
  it("dates Excel stores as day numbers become YYYY-MM-DD in the date columns only", () => {
    // 37103 = 2001-07-31, 46366 = 2026-12-10; grade 9 is a plain number and stays 9
    const book = zipSync({
      "xl/workbook.xml": strToU8("<workbook/>"),
      "xl/worksheets/sheet1.xml": strToU8('<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>holder_name</t></is></c><c r="B1" t="inlineStr"><is><t>holder_dob</t></is></c><c r="C1" t="inlineStr"><is><t>programme</t></is></c><c r="D1" t="inlineStr"><is><t>grade</t></is></c><c r="E1" t="inlineStr"><is><t>issued_on</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Arta K.</t></is></c><c r="B2"><v>37103</v></c><c r="C2" t="inlineStr"><is><t>Course</t></is></c><c r="D2"><v>9</v></c><c r="E2"><v>46366</v></c></row></sheetData></worksheet>'),
    });
    expect(workbookCsv(book)).toBe("holder_name,holder_dob,programme,grade,issued_on\nArta K.,2001-07-31,Course,9,2026-12-10\n");
  });
  it("an old .xls file or a broken workbook is refused with a clear error, not read as text", async () => {
    await expect(tableText(file("class.xls", "x"))).rejects.toThrow();
    await expect(tableText(file("class.xlsx", "not a zip"))).rejects.toThrow();
  });
  it("the names file for existing PDFs reads from Excel too", async () => {
    const r = parseMapping(await tableText(file("names.xlsx", xlsxBytes(MAPPING_ROWS))));
    expect(r.error).toBeUndefined();
    expect(r.map.get("arta-k.pdf")).toMatchObject({ holderName: "Arta K.", holderDob: "2001-04-12" });
  });
});
