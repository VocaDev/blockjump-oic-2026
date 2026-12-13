// /s/ISS-A: the public page of a school. Public, no login; nothing personal (see lib/school/public.ts).
import { notFound } from "next/navigation";
import { VerifyShell } from "@/components/verdict/VerifyShell";
import { getSchool } from "@/lib/school/server";
import { SchoolView } from "./SchoolView";
import { SchoolMissing } from "./NotFound";

export const dynamic = "force-dynamic";
export const metadata = { title: "Diplomark", robots: { index: true } };

export default async function Page({ params }: { params: Promise<{ issuer: string }> }) {
  const { issuer } = await params;
  let raw = issuer;
  try { raw = decodeURIComponent(issuer); } catch { /* keep as typed */ }
  const r = await getSchool(raw);
  if (!r.school && !r.unavailable) notFound();
  return (
    <VerifyShell>
      {r.school ? <SchoolView school={r.school} /> : <SchoolMissing unavailable={r.unavailable} />}
    </VerifyShell>
  );
}
