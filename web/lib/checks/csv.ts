// CSV parsing shared by the employer page (T6) and the bulk-check API (A8). RFC 4180 quoting, `,` or `;`.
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

