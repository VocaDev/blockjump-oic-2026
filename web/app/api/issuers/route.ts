import { NextResponse, type NextRequest } from "next/server";
import type { IssuerSummary } from "@/lib/api/types";
import { isMock, requireRole } from "@/lib/api/server";
import { listIssuers as mockList } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { listIssuers } from "@/lib/certs/service";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, "any");
  if (user instanceof NextResponse) return user;
  if (!isMock()) return guarded(async (d) => NextResponse.json<IssuerSummary[]>(await listIssuers(d, user)));
  return NextResponse.json<IssuerSummary[]>(mockList(user));
}
