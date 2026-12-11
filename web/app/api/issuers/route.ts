import { NextResponse, type NextRequest } from "next/server";
import type { IssuerSummary } from "@/lib/api/types";
import { isMock, notImplemented, requireRole } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, "any");
  if (user instanceof NextResponse) return user;
  if (!isMock()) return notImplemented(); // A7
  return NextResponse.json<IssuerSummary[]>(store().issuers);
}
