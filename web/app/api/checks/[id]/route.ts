import { NextResponse, type NextRequest } from "next/server";
import type { SavedCheck } from "@/lib/api/types";
import { apiError, isMock, requireRole } from "@/lib/api/server";
import { guarded } from "@/lib/certs/deps";
import { getCheck, receiptDeps } from "@/lib/checks/service";
import { store } from "@/lib/api/mock/store";
import { savedRow } from "@/lib/checks/input";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  const { id } = await params;
  if (!isMock()) return guarded(async (d) => NextResponse.json<SavedCheck>(await getCheck(d.pool, user, id, receiptDeps(d))));
  const c = store().checks.find((x) => x.checkId === id && x.orgId === user.orgId);
  if (!c) return apiError(404, "not_found", `No saved check ${id}`);
  const { orgId: _orgId, ...check } = c;
  return NextResponse.json<SavedCheck>({...check, rows: check.rows.map(savedRow)});
}
