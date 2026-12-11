import { NextResponse, type NextRequest } from "next/server";
import type { AuditEntry } from "@/lib/api/types";
import { isMock, notImplemented, requireRole } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";

/** issuer_admin and verifier: their own organisation's entries, newest first. */
export async function GET(req: NextRequest) {
  if (!isMock()) return notImplemented(); // A8
  const user = requireRole(req, ["issuer_admin", "verifier"]);
  if (user instanceof NextResponse) return user;
  const list = store()
    .audit.filter((a) => a.orgId === user.orgId)
    .map(({ orgId: _orgId, ...a }) => a)
    .reverse();
  return NextResponse.json<AuditEntry[]>(list);
}
