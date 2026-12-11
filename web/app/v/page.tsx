"use client";
// T3 (Tringa): /v: type a code (any case, any spacing), or drop an evidence bundle.
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PublicRecord } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { looksLikeCode, normCode } from "@/lib/verify/code";
import { MOCK_CODES } from "@/lib/verify/mock";
import { isRecord } from "@/lib/verify/source";
import { VerifyView } from "@/components/verdict/VerifyView";

const SHOW_SAMPLES = process.env.NEXT_PUBLIC_VERIFY_SAMPLES !== "0";

export default function CheckPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");
  const [bundle, setBundle] = useState<PublicRecord | null>(null);
  const [bundleErr, setBundleErr] = useState("");
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = `${t("check.title")} · Ura`;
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

  if (bundle)
    return (
      <>
        <button className="vr-btn ghost small" style={{ marginBottom: 12 }} onClick={() => setBundle(null)}>
          ← {t("verify.another")}
        </button>
        <VerifyView code={bundle.code} bundle={bundle} showAnother={false} />
      </>
    );

  return (
    <>
      <h1 className="vr-h1">{t("check.title")}</h1>
      <p className="vr-sub">{t("check.intro")}</p>

      <section className="vr-card">
        <form onSubmit={submit} noValidate>
          <label htmlFor="code" style={{ fontWeight: 600, display: "block", marginBottom: 6 }}>
            {t("check.codeLabel")}
          </label>
          <div className="vr-form">
            <div>
              <input
                id="code"
                className="vr-input"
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
              <p id="code-hint" className="vr-hint">
                {preview ? t("check.willOpen", { code: preview }) : t("check.codeHint")}
              </p>
              {err && <p className="vr-err" role="alert">{err}</p>}
            </div>
            <button className="vr-btn" type="submit">{t("check.button")}</button>
          </div>
        </form>
      </section>

      <section className="vr-card">
        <h2>{t("check.bundleTitle")}</h2>
        <p className="vr-hint" style={{ marginTop: 0, marginBottom: 10 }}>{t("check.bundleIntro")}</p>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void takeBundle(e.target.files?.[0])} data-testid="bundle-input" />
        <button className="vr-btn ghost" type="button" onClick={() => file.current?.click()}>{t("check.bundleButton")}</button>
        {bundleErr && <p className="vr-err" role="alert">{bundleErr}</p>}
      </section>

      {SHOW_SAMPLES && (
        <section className="vr-card">
          <h2>{t("check.demoTitle")}</h2>
          <p className="vr-hint" style={{ marginTop: 0 }}>{t("check.demoIntro")}</p>
          <div className="vr-demo">
            {MOCK_CODES.map((c) => (
              <Link key={c} className="vr-btn ghost small" href={`/v/${c}`}>{c}</Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
