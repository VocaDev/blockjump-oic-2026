"use client";
// The four possible results, shown from the real verdict engine (lib/verify decideVerdict, through mockOutcome) on the
// demo samples that ship with the app. Static: picking a sample swaps the card, nothing animates.
// Clearly labelled as demo data; the full result opens on /v/MOCK-…
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { mockOutcome, SAMPLES_ENABLED } from "@/lib/verify/mock";
import type { VerifyOutcome } from "@/lib/verify/types";
import { useI18n } from "@/lib/i18n";
import { noteLine, TONE } from "@/components/verdict/labels";

const SAMPLES = ["MOCK-VALID", "MOCK-CHANGED", "MOCK-REVOKED", "MOCK-FORGED"] as const;
type Sample = (typeof SAMPLES)[number];

function Mark({ ok }: { ok: boolean }) {
  return ok
    ? <svg className="ok" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
    : <svg className="bad" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>;
}

/** One verdict, laid out like a form of record: status in words, plain facts, the three checks. */
export function ResultCard({ res, code }: { res: VerifyOutcome; code: string }) {
  const { t, time, lang } = useI18n();
  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  const tone = TONE[res.verdict];
  const found = res.advanced.certVersions.length > 0;
  const chainOk = res.advanced.certVersions.every((v) => v.chainOk);
  const checks = [
    { ok: true, t: L("Regjistri u gjet", "Record found") },
    { ok: true, t: L("Gjurma e çdo versioni u rillogarit në shfletuesin tuaj", "Fingerprint of every version recomputed in your browser") },
    { ok: found && chainOk, t: found && chainOk ? L("Përputhet me zinxhirin publik", "Matches the public chain") : L("Nuk përputhet me zinxhirin publik", "Does not match the public chain") },
  ];
  const lines = res.notes.filter((n) => n.key !== "checked_record" && n.key !== "checked_pdf");
  return (
    <article className={`rc tone-${tone}`} aria-live="polite">
      <header>
        <div>
          <p className="rc-label">{L("Rezultati", "Result")}</p>
          <h3>{t(`verdict.${res.verdict}`)}</h3>
        </div>
        <span className="rc-code u-mono">{code}</span>
      </header>
      <p className="rc-line">{t(`verdict.${res.verdict}.line`, { issuer: res.issuerName ?? "—" })}</p>
      {lines.length > 0 && <ul className="rc-notes">{lines.slice(0, 2).map((n, i) => <li key={i}>{noteLine(n, t, time)}</li>)}</ul>}
      <dl className="rc-facts">
        {res.programme && <div><dt>{t("field.programme")}</dt><dd>{res.programme}</dd></div>}
        <div><dt>{t("field.issuer")}</dt><dd>{res.issuerName ?? "—"}</dd></div>
        <div><dt>{t("history.title")}</dt><dd>{res.versions.length}</dd></div>
      </dl>
      <ul className="rc-checks">
        {checks.map((c, i) => <li key={i} className={c.ok ? "" : "fail"}><Mark ok={c.ok} />{c.t}</li>)}
      </ul>
      {SAMPLES_ENABLED && <Link className="rc-open" href={`/v/${code}`}>{L("Hap rezultatin e plotë", "Open the full result")}<ArrowRight size={15} aria-hidden /></Link>}
    </article>
  );
}

export function VerifyDemo() {
  const { t, lang } = useI18n();
  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  const [code, setCode] = useState<Sample>("MOCK-VALID");
  const res = useMemo(() => mockOutcome(code), [code]);
  const kind: Record<Sample, "valid" | "changed" | "revoked" | "forged"> = { "MOCK-VALID": "valid", "MOCK-CHANGED": "changed", "MOCK-REVOKED": "revoked", "MOCK-FORGED": "forged" };

  return (
    <div className="d-wrap">
      <div className="d-tabs" role="tablist" aria-label={L("Zgjidhni një shembull", "Choose a sample")}>
        {SAMPLES.map((c) => (
          <button key={c} role="tab" type="button" aria-selected={code === c} className={`d-tab t-${TONE[kind[c]]}`} onClick={() => setCode(c)}>
            {t(`verdict.${kind[c]}`)}
          </button>
        ))}
      </div>
      <div className="d-panel" role="tabpanel">
        <ResultCard res={res} code={code} />
        <p className="p-cap">{L("Motori i vërtetë i verifikimit, mbi shembuj demo që vijnë me aplikacionin.", "The real verification engine, on demo samples that ship with the app.")}</p>
      </div>
    </div>
  );
}
