"use client";
// T3 (Tringa): /v: type a code (any case, any spacing), or drop an evidence bundle.
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Blocks, FileJson, Fingerprint, Lock, QrCode, ScanLine, Search, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import type { PublicRecord } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { looksLikeCode, normCode } from "@/lib/verify/code";
import { MOCK_CODES } from "@/lib/verify/mock";
import { isRecord } from "@/lib/verify/source";
import { VerifyView } from "@/components/verdict/VerifyView";
import { SAMPLES_ENABLED } from "@/lib/verify/mock";
import { PdfLookup, UnknownPdf, type SelectedPdf } from "@/components/verdict/PdfLookup";
import { APP_NAME } from "@/lib/brand";

const SHOW_SAMPLES = process.env.NEXT_PUBLIC_VERIFY_SAMPLES !== "0" && SAMPLES_ENABLED;

export default function CheckPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");
  const [bundle, setBundle] = useState<PublicRecord | null>(null);
  const [bundleErr, setBundleErr] = useState("");
  const [selectedPdf, setSelectedPdf] = useState<SelectedPdf | null>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = `${t("check.title")} · ${APP_NAME}`;
  }, [t]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!looksLikeCode(value)) {
      setErr(t("check.badCode"));
      return;
    }
    router.push(`/v/${encodeURIComponent(normCode(value))}`);
  }

  async function takeBundle(f: File | undefined) {
    setBundleErr("");
    setBundle(null);
    if (!f) return;
    try {
      const json = JSON.parse(await f.text());
      if (!isRecord(json)) throw new Error("shape");
      setBundle(json);
    } catch {
      setBundleErr(t("check.bundleBad"));
    }
  }

  const preview = value.trim() && looksLikeCode(value) ? normCode(value) : "";

  if (bundle || selectedPdf)
    return (
      <>
        <button className="vr-btn ghost small" style={{ marginBottom: 12 }} onClick={() => { setBundle(null); setSelectedPdf(null); }}>
          <ArrowLeft size={15} aria-hidden /> {t("verify.another")}
        </button>
        {selectedPdf
          ? <VerifyView code={selectedPdf.code} initialFile={selectedPdf.file} absent={<UnknownPdf links={selectedPdf.links} />} showAnother={false} />
          : <VerifyView code={bundle!.code} bundle={bundle!} showAnother={false} />}
      </>
    );

  return (
    <>
      <section className="vr-hero">
        <span className="vr-eyebrow"><ShieldCheck size={14} aria-hidden /> {t("check.eyebrow")}</span>
        <h1>{t("check.heroTitle")}</h1>
        <p className="lead">{t("check.intro")}</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="code" className="vr-sr">{t("check.codeLabel")}</label>
          <div className="vr-search">
            <div className="vr-search-field">
              <QrCode size={22} aria-hidden />
              <input
                id="code"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setErr("");
                }}
                placeholder={t("check.codePlaceholder")}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                inputMode="text"
                aria-describedby="code-hint"
                aria-invalid={!!err}
              />
            </div>
            <button className="vr-btn big" type="submit">
              <Search size={18} aria-hidden />
              {t("check.button")}
            </button>
          </div>
          <p id="code-hint" className="vr-hint">
            {preview ? t("check.willOpen", { code: preview }) : t("check.codeHint")}
          </p>
          {err && <p className="vr-err" role="alert">{err}</p>}
        </form>
        <div className="vr-trust">
          <span><Fingerprint size={14} aria-hidden /> {t("check.trust.device")}</span>
          <span><Blocks size={14} aria-hidden /> {t("check.trust.chain")}</span>
          <span><Lock size={14} aria-hidden /> {t("check.trust.free")}</span>
        </div>
      </section>

      <PdfLookup onSelect={setSelectedPdf} />
      <h2 className="vr-sr">{t("how.title")}</h2>
      <ol className="vr-how">
        <li><span className="ic"><ScanLine size={18} aria-hidden /></span><b>{t("how.1.t")}</b><p>{t("how.1.d")}</p></li>
        <li><span className="ic"><Fingerprint size={18} aria-hidden /></span><b>{t("how.2.t")}</b><p>{t("how.2.d")}</p></li>
        <li><span className="ic"><Blocks size={18} aria-hidden /></span><b>{t("how.3.t")}</b><p>{t("how.3.d")}</p></li>
      </ol>

      <div className={SHOW_SAMPLES ? "vr-grid2" : ""}>
        <section className="vr-card">
          <h2><FileJson size={18} aria-hidden /> {t("check.bundleTitle")}</h2>
          <p className="vr-hint" style={{ marginTop: 0, marginBottom: 12 }}>{t("check.bundleIntro")}</p>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void takeBundle(e.target.files?.[0])} data-testid="bundle-input" />
          <button className="vr-btn ghost" type="button" onClick={() => file.current?.click()}>
            <Upload size={16} aria-hidden /> {t("check.bundleButton")}
          </button>
          {bundleErr && <p className="vr-err" role="alert">{bundleErr}</p>}
        </section>

        {SHOW_SAMPLES && (
          <section className="vr-card">
            <h2><Sparkles size={18} aria-hidden /> {t("check.demoTitle")}</h2>
            <p className="vr-hint" style={{ marginTop: 0 }}>{t("check.demoIntro")}</p>
            <div className="vr-demo">
              {MOCK_CODES.map((c) => (
                <Link key={c} className="vr-btn ghost small" href={`/v/${c}`}>{c}</Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
