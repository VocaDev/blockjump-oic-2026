import { NextResponse, type NextRequest } from "next/server";
import type { BulkCheckBody, BulkCheckResult, CheckInput } from "@/lib/api/types";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { guarded } from "@/lib/certs/deps";
import { bulkCheck as realBulkCheck } from "@/lib/checks/service";
import { bulkCheck } from "@/lib/api/mock/store";

import { isCheckInput, MAX_ROWS } from "@/lib/checks/input";
import { csvProblem, dataRows } from "@/lib/checks/csv";

export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  const b = await readJson<BulkCheckBody>(req);
  if (!b || typeof b !== "object") return apiError(400, "bad_request", "Provide spreadsheet rows or a document");
  let batch: string | CheckInput[];
  if ("csv" in b && typeof b.csv === "string") {
    if (b.csv.length > 200_000) return apiError(400, "too_large", "The list is too large");
    if (csvProblem(b.csv)) return apiError(400, "no_code_column", "The list needs a `code` column: the first row must be code, holder_name.");
    batch = b.csv;
  } else if ("rows" in b && Array.isArray(b.rows)) batch = b.rows;
  else return apiError(400, "bad_request", "Provide spreadsheet rows or a document");
  const input = typeof batch === "string" ? dataRows(batch) : batch;
  if (!input.length || input.length > MAX_ROWS) return apiError(400, "bad_request", `Provide 1 to ${MAX_ROWS} rows`);
  if (!input.every(isCheckInput)) return apiError(400, "bad_request", "Invalid code, name, source or PDF fingerprint");
  if (!isMock()) return guarded(async (d) => NextResponse.json<BulkCheckResult>(await realBulkCheck(d, user, batch)));
  const { checkId, rows } = bulkCheck(user, batch);
  return NextResponse.json<BulkCheckResult>({ checkId, rows });
}
