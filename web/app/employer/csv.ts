// T6 (Tringa): small CSV helpers for the employer bulk check (input preview, export). RFC 4180 quoting.
import type { BulkRow } from "@/lib/api/types";

/** Splits CSV text into rows of cells; handles quotes, "" escapes, CRLF and a UTF-8 BOM. */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === "," || c === ";") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

/** Data rows (header `code,holder_name` dropped if present). */
export function dataRows(text: string): { code: string; holderName: string }[] {
  const rows = parseCsv(text);
  if (rows[0] && /^\s*code\s*$/i.test(rows[0][0] ?? "")) rows.shift();
  return rows.map((r) => ({ code: (r[0] ?? "").trim(), holderName: (r[1] ?? "").trim() }));
}

const q = (v: string) => (/[",\r\n;]/.test(v) || /^[=+\-@]/.test(v) ? `"${(/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"` : v);

/** Export of a checked list. `=`/`+`/`-`/`@` at the start are neutralised (no formula injection in Excel). */
export function toCsv(rows: BulkRow[]): string {
  const head = ["row", "code", "holder_name", "verdict", "name_match", "reasons"];
  const lines = rows.map((r) =>
    [String(r.row), r.code, r.holderName, r.verdict, r.nameMatch === null ? "" : r.nameMatch ? "yes" : "no", r.reasons.join("; ")].map(q).join(","),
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
