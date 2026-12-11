import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, notImplemented, requireRole } from "@/lib/api/server";
import { mockPdf, normCode, store } from "@/lib/api/mock/store";

/** In mock mode a plain placeholder PDF; F2 renders the real one (with QR). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return notImplemented(); // A7 + F2
  const code = normCode((await params).code);
  const cert = store().certs.find((c) => c.summary.code === code && c.orgId === user.orgId);
  if (!cert) return apiError(404, "not_found", `No certificate ${code} in your organisation`);
  return new NextResponse(Buffer.from(mockPdf(cert.summary)), {
    headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="${code}.pdf"` },
  });
}
