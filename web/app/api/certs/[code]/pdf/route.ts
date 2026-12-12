import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, requireRole } from "@/lib/api/server";
import { mockPdf, normCode, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { certPdf } from "@/lib/certs/service";

/** In mock mode a plain placeholder PDF; F2 renders the real one (with QR). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const code = normCode((await params).code);
  if (!isMock())
    return guarded(async (d) =>
      new NextResponse(new Uint8Array(await certPdf(d, user, code)), {
        headers: { "content-security-policy": "sandbox", "cache-control": "private, no-store", "x-content-type-options": "nosniff", "content-type": "application/pdf", "content-disposition": `inline; filename="${code}.pdf"` },
      }),
    );
  const cert = store().certs.find((c) => c.summary.code === code && c.orgId === user.orgId);
  if (!cert) return apiError(404, "not_found", `No certificate ${code} in your organisation`);
  return new NextResponse(Buffer.from(cert.pdf ?? mockPdf(cert.summary)), {
    headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="${code}.pdf"` },
  });
}
