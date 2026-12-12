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
export function tableColumns(header: string[]) {
  const keys = header.map(s => s.toLowerCase().replace(/[^a-z0-9]/g, ""));
  return {
    code: keys.findIndex(k => ["code", "uracode", "certificatecode", "verificationcode", "verifyurl", "verificationlink"].includes(k)),
    name: keys.findIndex(k => ["holdername", "name", "fullname", "candidatename", "studentname"].includes(k)),
  };
}

export function dataRows(text: string): { code: string; holderName: string }[] {
  const rows = parseCsv(text);
  const {code, name} = tableColumns(rows[0] ?? []);
  const body = code < 0 ? rows : rows.slice(1);
  return body.map(r => ({ code: (r[code < 0 ? 0 : code] ?? "").trim(), holderName: (r[code < 0 ? 1 : name] ?? "").trim() }));
}

