import { NextResponse, type NextRequest } from "next/server";
import type { IssuerSummary } from "@/lib/api/types";
import { isMock, notImplemented, requireRole } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";

export async function GET(req: NextRequest) {
  if (!isMock()) return notImplemented(); // A7
  const user = requireRole(req, "any");
  if (user instanceof NextResponse) return user;
  return NextResponse.json<IssuerSummary[]>(store().issuers);
}
