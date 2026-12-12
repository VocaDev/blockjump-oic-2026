// T6 (Tringa): small CSV helpers for the employer bulk check (input preview, export). RFC 4180 quoting.
import type { BulkRow } from "@/lib/api/types";

export { parseCsv, dataRows, csvProblem, duplicateCodes } from "@/lib/checks/csv";

const q = (v: string) => (/[",\r\n;]/.test(v) || /^[=+\-@]/.test(v) ? `"${(/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"` : v);

/** Export of a checked list. `=`/`+`/`-`/`@` at the start are neutralised (no formula injection in Excel). */
export function toCsv(rows: BulkRow[]): string {
  const head = ["row", "code", "holder_name", "verdict", "name_match", "reasons", "source", "check_type", "pdf_result", "pdf_sha256"];
  const lines = rows.map((r) =>
    [String(r.row), r.code, r.holderName, r.verdict, r.nameMatch === null ? "" : r.nameMatch ? "yes" : "no", r.reasons.join("; "),
      r.source ?? "", r.pdfSha256 ? "certificate_pdf" : "code_reference", r.pdf ?? "", r.pdfSha256 ?? ""].map(q).join(","),
  );
  return "﻿" + [head.join(","), ...lines].join("\r\n") + "\r\n";
}

/** Canonical request body for POST /api/checks/bulk: header + one `code,holder_name` line per row (quoted only if needed). */
export function requestCsv(rows: { code: string; holderName: string }[]): string {
  const cell = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return ["code,holder_name", ...rows.map((r) => `${cell(r.code)},${cell(r.holderName)}`)].join("\n") + "\n";
}

export function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const EXAMPLE_CSV = "code,holder_name\nURA-7K2M-9QXD,Arta K.\nura 3f8p 2lwa,Besnik D.\nURA-9TQR-5HNC,Drita Morina\nURA-4JXV-8MZE,Elira S.\nURA-ZZZZ-0000,Nobody\n";
