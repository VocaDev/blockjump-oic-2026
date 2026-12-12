"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { schoolText } from "@/lib/school/text";

export function SchoolMissing({ unavailable }: { unavailable: boolean }) {
  const { lang } = useI18n();
  const x = schoolText(lang);
  return (
    <section className="vr-card" role="status">
      <h2>{unavailable ? x.unavailableTitle : x.notFoundTitle}</h2>
      <p>{unavailable ? x.unavailableBody : x.notFoundBody}</p>
      <Link className="vr-btn" href="/v">{x.home}</Link>
    </section>
  );
}
