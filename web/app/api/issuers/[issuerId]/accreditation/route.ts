import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { changeIssuer } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { setIssuerAccreditation } from "@/lib/certs/service";
import { readAccreditation, type Accreditation } from "@/lib/issuers/details";

async function write(req: NextRequest, issuerId: string, remove: boolean) {
  const user = await requireRole(req, ["accreditor"]);
  if (user instanceof NextResponse) return user;
  let accreditation: Accreditation | null = null;
  if (!remove) {
    const badge = readAccreditation(await readJson<unknown>(req));
    if (!badge) return apiError(400, "invalid_accreditation", "Enter the accrediting body and reference in plain text, and a valid date in YYYY-MM-DD format.");
    accreditation = badge;
  }
  if (isMock()) return handleServiceErrors(() => NextResponse.json(changeIssuer(user, issuerId, { accreditation })));
  return guarded(async (d) => NextResponse.json(await setIssuerAccreditation(d, user, issuerId, accreditation)));
}

type Context = { params: Promise<{ issuerId: string }> };

export async function PUT(req: NextRequest, { params }: Context) {
  return write(req, (await params).issuerId, false);
}

export async function DELETE(req: NextRequest, { params }: Context) {
  return write(req, (await params).issuerId, true);
}
