import { workbookCsv } from "@/lib/checks/office";
import { DocumentIssue } from "@/lib/checks/input";
import { tr } from "../_ui/lang-core";

export const TABLE_ACCEPT = ".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** An Excel (.xlsx) or plain-text (.csv) table as CSV text, so both go through the same parser. */
export async function tableText(file: File): Promise<string> {
  if (/\.xls$/i.test(file.name)) throw new DocumentIssue("unsupported");
  if (/\.xlsx$/i.test(file.name)) return workbookCsv(new Uint8Array(await file.arrayBuffer()));
  return file.text();
}

export const tableProblem = (): string =>
  tr("Skedari nuk u lexua. Ruajeni si Excel të ri (.xlsx) dhe provoni përsëri.", "The file could not be read. Save it as a newer Excel file (.xlsx) and try again.");
