import type { CheckInput } from "@/lib/api/types";
import { sha256Hex } from "@/lib/verify/hash";
import { csvProblem, dataRows } from "./csv";
import { DocumentIssue, MAX_FILE_BYTES, MAX_ROWS } from "./input";
import { wordReferences, workbookRows } from "./office";
import { readPdfReferences } from "./pdf-references";

export type DocumentMode = "reference" | "certificate";
export type SelectedDocument = { file: File; mode: DocumentMode; code: string };
type PdfLookup = (hash: string) => Promise<string[]>;

export async function documentRows(
  { file, mode, code }: SelectedDocument,
  lookup: PdfLookup,
  readPdf = readPdfReferences,
): Promise<CheckInput[]> {
  const source = file.name.slice(0, 255);
  const base = {source, holderName: "", code: ""};
  let pdfSha256: string | undefined;
  try {
    if (file.size > MAX_FILE_BYTES) throw new DocumentIssue("too_large");
    const ext = source.split(".").at(-1)?.toLowerCase();
    let rows: CheckInput[];
    switch (ext) {
      case "csv":
        if (file.size > 200_000) throw new DocumentIssue("too_complex");
        const csvText = await file.text();
        if (csvProblem(csvText)) throw new DocumentIssue("no_code_column");
        rows = dataRows(csvText);
        break;
      case "xlsx":
        rows = workbookRows(new Uint8Array(await file.arrayBuffer()));
        break;
      case "docx":
        rows = wordReferences(new Uint8Array(await file.arrayBuffer())).map(code => ({...base, code}));
        break;
      case "pdf": {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!new TextDecoder().decode(bytes.subarray(0, 1024)).includes("%PDF-")) throw new DocumentIssue("unreadable");
        let codes: string[] = [];
        let failedLookup = false;
        if (mode === "certificate") {
          pdfSha256 = await sha256Hex(bytes);
          if (code.trim()) codes = [code.trim()];
          else {
            try { codes = await lookup(pdfSha256); }
            catch { failedLookup = true; }
          }
        }
        if (!codes.length) codes = (await readPdf(bytes)).codes;
        if (!codes.length) throw new DocumentIssue(failedLookup ? "lookup_failed" : pdfSha256 ? "no_fingerprint" : "no_reference");
        rows = [...new Set(codes)].map(code => ({...base, code, pdfSha256}));
        break;
      }
      default: throw new DocumentIssue("unsupported");
    }
    if (!rows.length) throw new DocumentIssue("no_reference");
    if (rows.length > MAX_ROWS) throw new DocumentIssue("too_complex");
    return rows.map(row => ({...row, source}));
  } catch (e) {
    return [{...base, pdfSha256, issue: e instanceof DocumentIssue ? e.issue : "unreadable"}];
  }
}
