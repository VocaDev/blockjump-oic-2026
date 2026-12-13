import type { IssueCertBody } from "@/lib/api/types";
import { isDate, validExpiry } from "@/lib/certs/dates";
import { tr } from "../_ui/lang-core";

export const CSV_HEADER = ["holder_name", "holder_dob", "programme", "grade", "issued_on"] as const;
export const EXAMPLE_ROWS: string[][] = [
  ["holder_name", "holder_dob", "programme", "grade", "issued_on", "expires_on"],
  ["Arta K.", "2001-04-12", "Nursing Assistant (Level 4)", "9", "2026-12-10", "2028-12-10"],
  ["Blerim S.", "1999-09-30", "Nursing Assistant (Level 4)", "8", "2026-12-10", ""],
];
/** The same example as text, for the paste box. */
export const CSV_EXAMPLE = EXAMPLE_ROWS.map((r) => r.join(",")).join("\n") + "\n";

export type CsvRow = { row: number; body: IssueCertBody; errors: string[] };

/** Splits one CSV line; supports "quoted, fields" and "" escapes. */
export function splitLine(line: string): string[] {
  const out: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === "," || ch === ";") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function rowErrors(body: IssueCertBody, today: string): string[] {
  const errors: string[] = [];
  if (!body.holderName) errors.push(tr("mungon emri", "name missing"));
  if (!isDate(body.holderDob)) errors.push(tr("data e lindjes duhet YYYY-MM-DD", "birth date must be YYYY-MM-DD"));
  if (!body.programme) errors.push(tr("mungon programi", "programme missing"));
  if (!body.grade) errors.push(tr("mungon nota", "grade missing"));
  if (!isDate(body.issuedOn)) errors.push(tr("data e lëshimit duhet YYYY-MM-DD", "issue date must be YYYY-MM-DD"));
  if (isDate(body.holderDob) && isDate(body.issuedOn) && body.holderDob >= body.issuedOn) errors.push(tr("lindja pas lëshimit", "born after issue date"));
  if (isDate(body.issuedOn) && body.issuedOn > today) errors.push(tr("data e lëshimit në të ardhmen", "issue date in the future"));
  if (!validExpiry(body.expiresOn, body.issuedOn)) errors.push(tr("afati duhet të jetë një datë e vlefshme nga dita e lëshimit e tutje", "expiry must be a valid date on or after the issue date"));
  return errors;
}

/** today = "YYYY-MM-DD" (local); issue dates after it are refused, as in the single issue form. */
export function parseCsv(text: string, today: string = new Date().toLocaleDateString("sv-SE")): { rows: CsvRow[]; error?: string } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return { rows: [], error: tr("Skedari është bosh.", "The file is empty.") };
  const head = splitLine(lines[0]).map((h) => h.toLowerCase());
  const idx = CSV_HEADER.map((h) => head.indexOf(h));
  const expiryIndex = head.indexOf("expires_on");
  const missing = CSV_HEADER.filter((_, i) => idx[i] < 0);
  if (missing.length) return { rows: [], error: tr(`Mungojnë kolonat: ${missing.join(", ")}. Rreshti i parë duhet të jetë: ${CSV_HEADER.join(",")}`, `Missing columns: ${missing.join(", ")}. The first line must be: ${CSV_HEADER.join(",")}`) };
  const rows = lines.slice(1).map((line, i): CsvRow => {
    const cells = splitLine(line);
    const get = (k: number) => cells[idx[k]] ?? "";
    const body: IssueCertBody = { holderName: get(0), holderDob: get(1), programme: get(2), grade: get(3), issuedOn: get(4) };
    if (cells[expiryIndex]) body.expiresOn = cells[expiryIndex];
    return { row: i + 2, body, errors: rowErrors(body, today) };
  });
  if (rows.length === 0) return { rows, error: tr("Skedari ka vetëm kokën, pa rreshta.", "The file has only the header, no rows.") };
  return { rows };
}
