import { NextRequest, NextResponse } from "next/server";
import { apiError, isMock, isText, requireRole } from "@/lib/api/server";
import { getPool } from "@/lib/db/pool";
import { prepareBackground } from "@/lib/templates/background";
import { MAX_BACKGROUND, validLayout } from "@/lib/templates/layout";
import { createTemplate, listTemplates } from "@/lib/templates/store";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  return NextResponse.json(await listTemplates(isMock() ? null : getPool(), user.orgId), { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  if (Number(req.headers.get("content-length")) > MAX_BACKGROUND + 65536)
    return apiError(413, "file_too_large", "Choose a PDF of 4 MB or less.");
  const form = await req.formData().catch(() => null);
  const name = form?.get("name");
  const file = form?.get("background");
  let layout: unknown;
  try { layout = JSON.parse(String(form?.get("layout"))); } catch { /* invalid below */ }
  if (typeof name !== "string" || !isText(name, 100) || !validLayout(layout) || !(file instanceof File) || !file.size)
    return apiError(400, "invalid_template", "Provide a design name, a one-page PDF and field positions.");
  if (file.size > MAX_BACKGROUND) return apiError(413, "file_too_large", "Choose a PDF of 4 MB or less.");
  let background: Uint8Array;
  try { background = await prepareBackground(new Uint8Array(await file.arrayBuffer())); }
  catch (e) { return apiError(400, "invalid_pdf", e instanceof Error ? e.message : "Unreadable PDF"); }
  return NextResponse.json(await createTemplate(isMock() ? null : getPool(), user.orgId, name.trim(), layout, background), { status: 201 });
}
