import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { confirmSchoolEmail as mockConfirm } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { confirmSchoolEmail } from "@/lib/certs/service";

/** School admin: type the code from the email. */
export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin"]);
  if (user instanceof NextResponse) return user;
  const body = await readJson<{ code?: unknown }>(req);
  if (!body) return apiError(400, "bad_request", "Send the code.");
  if (isMock()) return handleServiceErrors(() => NextResponse.json(mockConfirm(user, body.code)));
  return guarded(async (d) => NextResponse.json(await confirmSchoolEmail(d, user, body.code)));
}
