"use client";
// A way forward under every result that is not green. Small on purpose; the verdict card stays the answer.
import Link from "next/link";
import { LifeBuoy, Mail, School } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { askSchoolHref, inviteSchoolHref, stepText } from "@/lib/verify/next-step";

export function NextStep({ code, issuerId, unknown }: { code: string; issuerId: string | null; unknown: boolean }) {
  const { lang } = useI18n();
  const x = stepText(lang);
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const ask = unknown ? null : askSchoolHref({ code, origin, lang, issuerId });
  if (!unknown && !ask) return null;
  return (
    <section className="vr-card" aria-label={x.title}>
      <h2><LifeBuoy size={18} aria-hidden /> {x.title}</h2>
      <div className="vr-row">
        {ask && (ask.startsWith("mailto:")
          ? <a className="vr-btn ghost" href={ask}><Mail size={16} aria-hidden /> {x.ask}</a>
          : <Link className="vr-btn ghost" href={ask}><School size={16} aria-hidden /> {x.school}</Link>)}
        {unknown && <a className="vr-btn ghost" href={inviteSchoolHref({ origin, lang })}><Mail size={16} aria-hidden /> {x.invite}</a>}
      </div>
      <p className="vr-hint">{unknown ? x.inviteHint : ask?.startsWith("mailto:") ? x.askHint : x.schoolHint}</p>
    </section>
  );
}
