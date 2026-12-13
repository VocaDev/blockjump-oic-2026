import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { ownIssuerProfile, updateIssuerNui as mockUpdateNui } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { getIssuerProfile, updateIssuerNui } from "@/lib/certs/service";
import { isNui } from "@/lib/issuers/details";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return guarded(async (d) => NextResponse.json(await getIssuerProfile(d, user)));
  const issuer = ownIssuerProfile(user.orgId);
  return issuer ? NextResponse.json(issuer) : apiError(403, "forbidden", "Your organisation is not an issuer.");
}

export async function PUT(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin"]);
  if (user instanceof NextResponse) return user;
  const body = await readJson<{ nui?: unknown }>(req);
  const nui = body?.nui;
  if (!isNui(nui)) return apiError(400, "invalid_nui", "Enter exactly 9 digits for the NUI.");
  if (isMock()) return handleServiceErrors(() => NextResponse.json(mockUpdateNui(user, nui)));
  return guarded(async (d) => NextResponse.json(await updateIssuerNui(d, user, nui)));
}
