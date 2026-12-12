"use client";
// "Add to LinkedIn" on the public verify page. Shown only for a valid verdict. The link carries the programme,
// the school name, the issue date, the code and the public verify URL, all of which this page already shows to everyone.
import { Share2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { linkedInAddUrl } from "@/lib/share/linkedin";
import type { VerifyOutcome } from "@/lib/verify/types";
import { fakeText } from "./fake-text";

export function AddToLinkedIn({ r }: { r: VerifyOutcome }) {
  const { lang } = useI18n();
  if (r.verdict !== "valid" || !r.programme || !r.issuerName || !r.issuedOn) return null;
  const base = (process.env.NEXT_PUBLIC_VERIFY_BASE || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/+$/, "");
  const href = linkedInAddUrl({ programme: r.programme, issuerName: r.issuerName, issuedOn: r.issuedOn, code: r.code, verifyUrl: `${base}/v/${r.code}` });
  const x = fakeText(lang);
  return (
    <a className="vr-btn ghost small" href={href} target="_blank" rel="noopener noreferrer" title={x.liHint}>
      <Share2 size={15} aria-hidden /> {x.li}
    </a>
  );
}
