import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { sendSchoolEmailCode as mockSend } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { sendSchoolEmailCode } from "@/lib/certs/service";

/** School admin: save website + contact email and mail a 6-digit code to that address. */
export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin"]);
  if (user instanceof NextResponse) return user;
  const body = await readJson<{ website?: unknown; email?: unknown }>(req);
  if (!body) return apiError(400, "bad_request", "Send the website and the email address.");
  if (isMock()) return handleServiceErrors(() => NextResponse.json(mockSend(user, body)));
  return guarded(async (d) => NextResponse.json(await sendSchoolEmailCode(d, user, body)));
}
