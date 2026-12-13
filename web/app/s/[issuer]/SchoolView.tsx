"use client";
// Public school page. No login, no person on it. The check box is the same lookup as /v.
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Copy, History, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { isVerified, verificationStatus } from "@/lib/issuers/details";
import { hasExpired } from "@/lib/certs/dates";
import { looksLikeCode, normCode } from "@/lib/verify/code";
import { historyReason, schoolText } from "@/lib/school/text";
import type { SchoolPublic } from "@/lib/school/public";
import { PdfLookup, UnknownPdf, type SelectedPdf } from "@/components/verdict/PdfLookup";
import { VerifyView } from "@/components/verdict/VerifyView";
import "./school.css";

export function SchoolView({ school }: { school: SchoolPublic }) {
  const { lang, t, time, day } = useI18n();
  const x = schoolText(lang);
  const router = useRouter();
  const [value, setValue] = useState("");
  const [err, setErr] = useState(false);
  const [pdf, setPdf] = useState<SelectedPdf | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setOrigin(window.location.origin);
    const c = new URLSearchParams(window.location.search).get("code"); // from "Ask the school" on a result
    if (c && looksLikeCode(c)) setValue(normCode(c));
  }, []);
  useEffect(() => { document.title = `${school.name} · Diplomark`; }, [school.name]);

  const url = `${origin}/s/${school.issuerId}`;
  const snippet = x.embedText(url);
  const ok = isVerified(school.status);

  function go(e: FormEvent) {
    e.preventDefault();
    if (!looksLikeCode(value)) return setErr(true);
    router.push(`/v/${encodeURIComponent(normCode(value))}`);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the text is selectable */ }
  }

  if (pdf)
    return (
      <>
        <button className="vr-btn ghost small" style={{ marginBottom: 12 }} onClick={() => setPdf(null)}>
          <ArrowLeft size={15} aria-hidden /> {x.another}
        </button>
        <VerifyView code={pdf.code} initialFile={pdf.file} absent={<UnknownPdf links={pdf.links} />} showAnother={false} />
      </>
    );

  return (
    <>
      <section className="sc-head">
        <span className="vr-eyebrow"><ShieldCheck size={14} aria-hidden /> {x.eyebrow}</span>
        <div className="sc-mark" style={school.colour ? ({ "--sc-colour": school.colour } as React.CSSProperties) : undefined} aria-hidden>
          {school.logoUrl ? <img src={school.logoUrl} alt="" /> : school.name.slice(0, 1).toUpperCase()}
        </div>
        <h1>{school.name}</h1>
        <div className="sc-pills">
          <span className={`sc-pill ${ok ? "ok" : school.status === "pending" ? "" : "bad"}`}>
            {ok ? <BadgeCheck size={13} aria-hidden /> : <ShieldAlert size={13} aria-hidden />} {t(`status.${verificationStatus(school.status)}`)}
          </span>
          <span className="sc-pill">{x.count(school.certificates.total)}</span>
          {school.certificates.total > 0 && <span className="sc-pill">{x.active(school.certificates.active)}</span>}
          {school.accreditation && <span className="sc-pill">{t(hasExpired(school.accreditation.validUntil) ? "school.accreditationExpired" : "school.accreditation", school.accreditation)}</span>}
        </div>
        {school.nui && <p className="sc-note">{t("school.registeredBusiness", { nui: school.nui })}</p>}
        {school.emailDomain && <p className="sc-note">{t("school.emailDomainVerified", { domain: school.emailDomain })}</p>}
        {ok && school.nui && !school.accreditation && <p className="sc-note">{t("school.noAccreditation")}</p>}
        {school.keyCustody && <p className="sc-note" data-testid="key-custody">{t(`custody.${school.keyCustody}`)}</p>}
        <p className="sc-note">{x.publicNote}</p>
      </section>

      <section className="vr-card">
        <h2><Search size={18} aria-hidden /> {x.checkTitle}</h2>
        <form onSubmit={go} noValidate>
          <label htmlFor="sc-code" className="vr-sr">{x.codeLabel}</label>
          <div className="sc-check">
            <input id="sc-code" value={value} onChange={(e) => { setValue(e.target.value); setErr(false); }} placeholder={x.codePlaceholder}
              autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={err} />
            <button className="vr-btn" type="submit"><Search size={16} aria-hidden /> {x.go}</button>
          </div>
          {err && <p className="vr-err" role="alert">{x.codeBad}</p>}
          <p className="vr-hint">{x.checkHint}</p>
        </form>
      </section>
      <PdfLookup onSelect={setPdf} />

      <div className="sc-grid">
        <section className="vr-card">
          <h2><History size={18} aria-hidden /> {t("school.history")}</h2>
          <ol className="sc-hist">
            {school.history.map((h) => (
              <li key={h.n}>
                <b>v{h.n} · {t(`status.${verificationStatus(h.status)}`)}</b>
                {/* dates are formatted in the reader's locale and time zone, so only after mount (server and browser differ) */}
                <small>
                  {!origin ? "…" : h.recordedAt ? `${x.recorded} ${time(h.recordedAt)}` : `${x.unrecorded} (${x.block} ${h.blockNumber})`}
                  {origin && h.effectiveFrom ? ` · ${x.from} ${day(h.effectiveFrom)}` : ""}
                </small>
                {h.reason && <small>{historyReason(h.reason, lang)}</small>}
              </li>
            ))}
          </ol>
          <p className="vr-hint">{x.historyHint}</p>
        </section>

        <section className="vr-card">
          <h2><Copy size={18} aria-hidden /> {x.embedTitle}</h2>
          <textarea className="sc-embed" readOnly value={snippet} onFocus={(e) => e.currentTarget.select()} aria-label={x.embedTitle} />
          <div className="vr-row" style={{ marginTop: 10 }}>
            <button className="vr-btn ghost small" type="button" onClick={() => void copy()}><Copy size={14} aria-hidden /> {copied ? x.copied : x.copy}</button>
            <Link className="vr-link" href="/v">{x.home}</Link>
          </div>
          <p className="vr-hint">{x.embedHint}</p>
        </section>
      </div>
    </>
  );
}
