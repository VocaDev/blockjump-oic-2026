import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { DOMParser as XmlParser } from "@xmldom/xmldom";
import { zipSync, strToU8 } from "fflate";
import { sha256Hex } from "@/lib/verify/hash";
import { documentRows, type SelectedDocument } from "./documents";
import { wordReferences, workbookRows } from "./office";
import { inputProblem } from "./input";
import { referenceCodes } from "./references";

const A = "URA-7K2M-9QXD", B = "URA-AB12-CD34";
const pack = (files: Record<string, string>) => zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
const rels = (target: string) => `<Relationships xmlns="urn:rels"><Relationship Id="r1" Type="u/hyperlink" Target="${target}" TargetMode="External"/></Relationships>`;
const file = (name: string, bytes: string): SelectedDocument => ({file: new File([bytes], name), mode: "certificate", code: ""});
const pdf = file("record.pdf", "%PDF-1.7 original bytes");

describe("employer document checks", () => {
  beforeAll(() => vi.stubGlobal("DOMParser", XmlParser));
  afterAll(() => vi.unstubAllGlobals());

  it("distinguishes codes in prose or encoded links from ordinary text", () => {
    expect(referenceCodes("Diplomark code here. https://example.invalid/v/ura%2D7k2m%2D9qxd and URA- AB12 - CD34")).toEqual([A, B]);
  });

  it("reads Word codes split over styled runs and hidden hyperlink destinations", () => {
    const data = pack({
      "word/document.xml": `<w:document xmlns:w="urn:word" xmlns:r="urn:relation"><w:p><w:r><w:t>URA-7K2M-</w:t></w:r><w:r><w:t>9QXD</w:t></w:r></w:p><w:p><w:hyperlink r:id="r1"><w:r><w:t>Verify</w:t></w:r></w:hyperlink></w:p></w:document>`,
      "word/_rels/document.xml.rels": rels("https://example.invalid/v/" + B),
    });
    expect(wordReferences(data)).toEqual([A, B]);
  });

  it("maps named Excel columns, rich shared strings, sparse cells and a hyperlink across sheets", () => {
    const data = pack({
      "xl/workbook.xml": "<workbook/>",
      "xl/sharedStrings.xml": "<sst><si><r><t>Arta </t></r><r><t>D.</t></r></si></sst>",
      "xl/worksheets/sheet1.xml": `<worksheet xmlns:r="urn:R"><sheetData>
        <row><c r="B1" t="inlineStr"><is><t>Holder Name</t></is></c><c r="F1" t="inlineStr"><is><t>Code</t></is></c></row>
        <row><c r="B2" t="s"><v>0</v></c><c r="F2" t="inlineStr"><is><t>View record</t></is></c></row>
        </sheetData><hyperlinks><hyperlink ref="F2" r:id="r1"/></hyperlinks></worksheet>`,
      "xl/worksheets/_rels/sheet1.xml.rels": rels("https://example.invalid/v/" + A),
      "xl/worksheets/sheet2.xml": `<worksheet><row><c t="inlineStr"><is><t>Reference ${B}</t></is></c></row></worksheet>`,
    });
    expect(workbookRows(data)).toEqual([{code: A, holderName: "Arta D."}, {code: B, holderName: ""}]);
  });

  it("limits expansion before parsing large Office XML", () => {
    expect(() => wordReferences(pack({"word/document.xml": "a".repeat(4_000_001)}))).toThrow(/limit/);
  });

  it("keeps a CV reference separate from a certificate fingerprint, including exact registered scans", async () => {
    const digest = await sha256Hex("%PDF-1.7 original bytes");
    const lookup = vi.fn(async () => [B]);
    const read = vi.fn(async () => ({text: A, codes: [A], links: []}));
    expect(await documentRows({...pdf, mode: "reference"}, lookup, read)).toEqual([{code: A, holderName: "", source: pdf.file.name, pdfSha256: undefined}]);
    expect(lookup).not.toHaveBeenCalled();
    expect(await documentRows(pdf, lookup, read)).toEqual([{code: B, holderName: "", source: pdf.file.name, pdfSha256: digest}]);
    expect(lookup).toHaveBeenCalledWith(digest);
    expect(read).toHaveBeenCalledTimes(1);
    expect((await documentRows(pdf, async () => [], read))[0]).toMatchObject({code: A, pdfSha256: digest});
  });

  it("preserves missing references, fingerprint misses and lookup failures as distinct outcomes", async () => {
    const read = async () => ({text: "", codes: [], links: []});
    const none = async () => [];
    const fail = async () => { throw new Error("offline"); };
    const rows = [
      ...(await documentRows({...pdf, mode:"reference"}, none, read)),
      ...(await documentRows(pdf, none, read)),
      ...(await documentRows(pdf, fail, read)),
    ];
    expect(rows.map(r => [r.issue, inputProblem(r, 1)?.verdict])).toEqual([
      ["no_reference", "no_reference"], ["no_fingerprint", "unregistered"], ["lookup_failed", "error"],
    ]);
  });

  it("maps CSV columns by their headers and reports a per-file error for legacy binary formats", async () => {
    expect(await documentRows(file("list.csv", "name,code\nArta," + A), async () => [])).toMatchObject([{code: A, holderName: "Arta", source: "list.csv"}]);
    expect(await documentRows(file("list.xls", ""), async () => [])).toMatchObject([{issue: "unsupported"}]);
  });
});
