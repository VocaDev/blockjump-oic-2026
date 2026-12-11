import type { IssueCertBody } from "@/lib/api/types";

export const CSV_HEADER = ["holder_name", "holder_dob", "programme", "grade", "issued_on"] as const;
export const CSV_EXAMPLE =
  "holder_name,holder_dob,programme,grade,issued_on\n" +
  "Arta K.,2001-04-12,Nursing Assistant (Level 4),9,2026-12-10\n" +
  "Blerim S.,1999-09-30,Nursing Assistant (Level 4),8,2026-12-10\n";

export type CsvRow = { row: number; body: IssueCertBody; errors: string[] };

/** Splits one CSV line; supports "quoted, fields" and "" escapes. */
function splitLine(line: string): string[] {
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

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** today = "YYYY-MM-DD" (local); issue dates after it are refused, as in the single issue form. */
export function parseCsv(text: string, today: string = new Date().toLocaleDateString("sv-SE")): { rows: CsvRow[]; error?: string } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return { rows: [], error: "Skedari është bosh." };
  const head = splitLine(lines[0]).map((h) => h.toLowerCase());
  const idx = CSV_HEADER.map((h) => head.indexOf(h));
  const missing = CSV_HEADER.filter((_, i) => idx[i] < 0);
  if (missing.length) return { rows: [], error: `Mungojnë kolonat: ${missing.join(", ")}. Rreshti i parë duhet të jetë: ${CSV_HEADER.join(",")}` };
  const rows = lines.slice(1).map((line, i): CsvRow => {
    const cells = splitLine(line);
    const get = (k: number) => cells[idx[k]] ?? "";
    const body: IssueCertBody = { holderName: get(0), holderDob: get(1), programme: get(2), grade: get(3), issuedOn: get(4) };
    const errors: string[] = [];
    if (!body.holderName) errors.push("mungon emri");
    if (!DATE.test(body.holderDob)) errors.push("data e lindjes duhet YYYY-MM-DD");
    if (!body.programme) errors.push("mungon programi");
    if (!body.grade) errors.push("mungon nota");
    if (!DATE.test(body.issuedOn)) errors.push("data e lëshimit duhet YYYY-MM-DD");
    if (DATE.test(body.holderDob) && DATE.test(body.issuedOn) && body.holderDob >= body.issuedOn) errors.push("lindja pas lëshimit");
    if (DATE.test(body.issuedOn) && body.issuedOn > today) errors.push("data e lëshimit në të ardhmen");
    return { row: i + 2, body, errors };
  });
  if (rows.length === 0) return { rows, error: "Skedari ka vetëm kokën, pa rreshta." };
  return { rows };
}
