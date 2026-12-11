import { NextResponse, type NextRequest } from "next/server";
import type { BulkCheckBody, BulkCheckResult } from "@/lib/api/types";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { guarded } from "@/lib/certs/deps";
import { bulkCheck as realBulkCheck } from "@/lib/checks/service";
import { bulkCheck } from "@/lib/api/mock/store";

const MAX_ROWS = 500;

export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  const b = await readJson<BulkCheckBody>(req);
  if (typeof b?.csv !== "string" || !b.csv.trim()) return apiError(400, "bad_request", "csv (code,holder_name) is required");
  if (b.csv.length > 200_000) return apiError(400, "too_large", "CSV is too large");
  if (b.csv.split(/\r?\n/).filter((l) => l.trim()).length > MAX_ROWS + 1) return apiError(400, "too_many_rows", `At most ${MAX_ROWS} rows`);
  if (!isMock()) return guarded(async (d) => NextResponse.json<BulkCheckResult>(await realBulkCheck(d, user, b.csv)));
  const { checkId, rows } = bulkCheck(user, b.csv);
  return NextResponse.json<BulkCheckResult>({ checkId, rows });
}
