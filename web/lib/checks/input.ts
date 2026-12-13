import type { BulkRow, CheckInput, CheckIssue } from "@/lib/api/types";
import { looksLikeCode, normCode } from "@/lib/verify/code";

export const MAX_ROWS = 500;
export const MAX_FILES = 20;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ISSUE_TEXT: Record<CheckIssue, string> = {
  no_reference: "No readable Diplomark code or verification link was found.",
  no_fingerprint: "No Diplomark record was found for these exact PDF bytes or its readable references.",
  unsupported: "Choose an Excel, Word or PDF file (.xlsx, .csv, .docx, .pdf).",
  unreadable: "The document could not be read. Check its format or remove password protection.",
  too_large: "The file exceeds the 10 MB limit.",
  too_complex: "The document exceeds the extraction limit.",
  lookup_failed: "The fingerprint lookup is unavailable. Retry the check.",
  no_code_column: "The file needs a `code` column: the first row must be code, holder_name.",
};

export class DocumentIssue extends Error {
  constructor(readonly issue: CheckIssue) { super(ISSUE_TEXT[issue]); }
}

export function isCheckInput(value: unknown): value is CheckInput {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return typeof r.code === "string" && r.code.length <= 2048 &&
    typeof r.holderName === "string" && r.holderName.length <= 500 &&
    (r.source === undefined || (typeof r.source === "string" && r.source.length <= 300)) &&
    (r.pdfSha256 === undefined || (typeof r.pdfSha256 === "string" && /^[a-f0-9]{64}$/.test(r.pdfSha256))) &&
    (r.issue === undefined || (typeof r.issue === "string" && Object.hasOwn(ISSUE_TEXT, r.issue) && !r.code));
}

export function inputProblem(input: CheckInput, row: number): BulkRow | null {
  const { code: raw, holderName, source, pdfSha256, issue } = input;
  const code = normCode(raw);
  if (issue) {
    const verdict = issue === "no_reference" ? "no_reference" : issue === "no_fingerprint" ? "unregistered" : "error";
    return { row, code, holderName, source, pdfSha256, issue, nameMatch: null, verdict, reasons: [ISSUE_TEXT[issue]] };
  }
  if (looksLikeCode(raw)) return null;
  return { row, code, holderName, source, pdfSha256, verdict: "error", nameMatch: null, reasons: [raw.trim() ? "Invalid Diplomark code" : "Missing Diplomark code"] };
}

export function inputCsv(rows: CheckInput[]): string {
  const quote = (s: string) => '"' + s.replace(/"/g, '""') + '"';
  return ["source,code,holder_name,pdf_sha256", ...rows.map(r =>
    [r.source ?? "", r.code, r.holderName, r.pdfSha256 ?? ""].map(quote).join(","),
  )].join("\n");
}

/** Old saved CSV checks used the generic forged verdict for a missing code. */
export function savedRow(row: BulkRow): BulkRow {
  const unregistered = row.verdict === "forged" && row.reasons.some(r => /^not registered(?:: no record for this code)?$/i.test(r));
  return {...row, verdict: unregistered ? "unregistered" : row.verdict, nameMatch: row.holderName.trim() ? row.nameMatch : null};
}
