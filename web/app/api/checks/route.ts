import { NextResponse, type NextRequest } from "next/server";
import type { SavedCheckSummary } from "@/lib/api/types";
import { isMock, notImplemented, requireRole } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return notImplemented(); // A8
  const list = store()
    .checks.filter((c) => c.orgId === user.orgId)
    .map((c) => ({ checkId: c.checkId, createdAt: c.createdAt, rowCount: c.rows.length }))
    .reverse();
  return NextResponse.json<SavedCheckSummary[]>(list);
}
