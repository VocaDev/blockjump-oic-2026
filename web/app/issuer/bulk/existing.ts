// "Register the PDFs you already issued": pure logic for the multi-file drop (no React, no fetch).
// Each file goes through the same original-PDF registration as the single issue form
// (POST /api/certs with the file → lib/certs/service.ts issueCert), strictly one at a time,
// so the Registry's one-write queue is never hit in parallel and one bad file never stops the rest.
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { rowErrors, splitLine } from "./csv";

export const MAX_FILES = 100;

export type Defaults = { programme: string; grade: string; issuedOn: string };
export type PdfRow = {
  id: number;
  file: File;
  holderName: string;
  holderDob: string;
  /** set only by the mapping file */
  programme?: string;
  grade?: string;
  issuedOn?: string;
};
export type Mapped = { holderName: string; holderDob: string; programme?: string; grade?: string; issuedOn?: string };
export type FileState = { state: "waiting" | "running" | "done" | "error"; cert?: CertSummary; message?: string };

export const MAPPING_ROWS: string[][] = [
  ["file_name", "holder_name", "holder_dob"],
  ["arta-k.pdf", "Arta K.", "2001-04-12"],
  ["blerim-s.pdf", "Blerim S.", "1999-09-30"],
];
export const MAPPING_EXAMPLE = MAPPING_ROWS.map((r) => r.join(",")).join("\n") + "\n";

const key = (name: string) => name.trim().toLowerCase();

/** A table (Excel or text): file_name, holder_name, holder_dob (+ optional programme, grade, issued_on). Unknown columns are ignored. */
export function parseMapping(text: string): { map: Map<string, Mapped>; error?: string } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  const head = (lines[0] ? splitLine(lines[0]) : []).map((h) => h.toLowerCase());
  const col = (...names: string[]) => head.findIndex((h) => names.includes(h));
  const iFile = col("file_name", "file", "filename");
  const iName = col("holder_name", "name");
  if (iFile < 0 || iName < 0) return { map: new Map(), error: "The first line must have file_name and holder_name (holder_dob optional)." };
  const iDob = col("holder_dob", "dob"), iProg = col("programme", "program"), iGrade = col("grade"), iIssued = col("issued_on");
  const map = new Map<string, Mapped>();
  for (const line of lines.slice(1)) {
    const c = splitLine(line);
    const file = c[iFile];
    if (!file) continue;
    map.set(key(file), {
      holderName: c[iName] ?? "",
      holderDob: iDob >= 0 ? c[iDob] ?? "" : "",
      ...(iProg >= 0 && c[iProg] ? { programme: c[iProg] } : {}),
      ...(iGrade >= 0 && c[iGrade] ? { grade: c[iGrade] } : {}),
      ...(iIssued >= 0 && c[iIssued] ? { issuedOn: c[iIssued] } : {}),
    });
  }
  return { map };
}

export const applyMapping = (rows: PdfRow[], map: Map<string, Mapped>): PdfRow[] =>
  rows.map((r) => {
    const m = map.get(key(r.file.name));
    return m ? { ...r, ...m, holderName: m.holderName || r.holderName, holderDob: m.holderDob || r.holderDob } : r;
  });

export function bodyFor(r: PdfRow, d: Defaults): IssueCertBody {
  return {
    holderName: r.holderName.trim().replace(/\s+/g, " "),
    holderDob: r.holderDob.trim(),
    programme: (r.programme ?? d.programme).trim(),
    grade: (r.grade ?? d.grade).trim() || "N/A",
    issuedOn: (r.issuedOn ?? d.issuedOn).trim(),
  };
}

/** Same checks as the single form and the CSV import. */
export const problems = (r: PdfRow, d: Defaults, today: string): string[] => rowErrors(bodyFor(r, d), today);

/**
 * Registers the rows one after the other with `register` (the API call). Every row ends as done or error;
 * a thrown error is recorded on its own row and the loop goes on. `onUpdate` fires after every state change.
 */
export async function registerAll(
  rows: PdfRow[],
  d: Defaults,
  register: (body: IssueCertBody, file: File) => Promise<CertSummary>,
  onUpdate: (id: number, s: FileState) => void,
  message: (e: unknown) => string = (e) => (e instanceof Error ? e.message : String(e)),
): Promise<{ done: number; failed: number }> {
  let done = 0, failed = 0;
  for (const r of rows) onUpdate(r.id, { state: "waiting" });
  for (const r of rows) {
    onUpdate(r.id, { state: "running" });
    try {
      onUpdate(r.id, { state: "done", cert: await register(bodyFor(r, d), r.file) });
      done++;
    } catch (e) {
      onUpdate(r.id, { state: "error", message: message(e) });
      failed++;
    }
  }
  return { done, failed };
}
