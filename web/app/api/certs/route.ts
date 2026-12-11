import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { apiError, isDate, isMock, isText, readJson, requireRole } from "@/lib/api/server";
import { issueCert as mockIssue, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { issueCert, listCerts } from "@/lib/certs/service";

const ISSUERS = ["issuer_admin", "issuer_staff"] as const;

export async function GET(req: NextRequest) {
  const user = await requireRole(req, [...ISSUERS]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return guarded(async (d) => NextResponse.json<CertSummary[]>(await listCerts(d, user)));
  const list = store().certs.filter((c) => c.orgId === user.orgId).map((c) => c.summary);
  return NextResponse.json<CertSummary[]>(list);
}

export async function POST(req: NextRequest) {
  const user = await requireRole(req, [...ISSUERS]);
  if (user instanceof NextResponse) return user;
  const b = await readJson<IssueCertBody>(req);
  if (!b || !isText(b.holderName) || !isText(b.programme) || !isText(b.grade, 20) || !isDate(b.holderDob) || !isDate(b.issuedOn))
    return apiError(400, "bad_request", "holderName, holderDob (YYYY-MM-DD), programme, grade and issuedOn (YYYY-MM-DD) are required");
  if (!isMock()) return guarded(async (d) => NextResponse.json<CertSummary>(await issueCert(d, user, b), { status: 201 }));
  // Review focus 2: Registry answers 201 but the chain write fails -> 502, never "issued".
  // Mock: a holder name containing "fail" simulates it (same rule as Flutura's UI mock).
  if (b.holderName.toLowerCase().includes("fail"))
    return apiError(502, "read_back_failed", "The Registry answered, but the chain did not confirm the write");
  return NextResponse.json<CertSummary>(mockIssue(user, b), { status: 201 });
}
