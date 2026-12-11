import { NextResponse, type NextRequest } from "next/server";
import type { SavedCheck } from "@/lib/api/types";
import { apiError, isMock, notImplemented, requireRole } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isMock()) return notImplemented(); // A8
  const user = requireRole(req, ["verifier"]);
  if (user instanceof NextResponse) return user;
  const { id } = await params;
  const c = store().checks.find((x) => x.checkId === id && x.orgId === user.orgId);
  if (!c) return apiError(404, "not_found", `No saved check ${id}`);
  const { orgId: _orgId, ...check } = c;
  return NextResponse.json<SavedCheck>(check);
}
