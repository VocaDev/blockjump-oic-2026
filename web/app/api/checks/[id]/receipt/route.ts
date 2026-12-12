import { NextResponse, type NextRequest } from "next/server";
import type { CheckReceipt } from "@/lib/api/types";
import { apiError, isMock, requireRole } from "@/lib/api/server";
import { guarded } from "@/lib/certs/deps";
import { retryReceipt } from "@/lib/checks/service";
import { store } from "@/lib/api/mock/store";

/** "Receipt pending, retry": writes the receipt of one saved check again. Own organisation only; recorded receipts are never rewritten. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  const { id } = await params;
  if (!isMock()) return guarded(async (d) => NextResponse.json<CheckReceipt>(await retryReceipt(d, user, id)));
  const c = store().checks.find((x) => x.checkId === id && x.orgId === user.orgId);
  if (!c?.receipt) return apiError(404, "no_receipt", "This check has no receipt");
  return NextResponse.json<CheckReceipt>(c.receipt);
}
