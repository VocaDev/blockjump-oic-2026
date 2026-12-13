"use client";
// Interactive demonstration: runs the real verdict engine (lib/verify decideVerdict, through mockOutcome) on the
// demo samples that ship with the app, and animates the same three checks the real verify page performs.
// Clearly labelled as demo data; the full result opens on /v/MOCK-…
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Blocks, Check, Database, Fingerprint, Minus, ShieldAlert, ShieldCheck, ShieldX, TriangleAlert, X } from "lucide-react";
import { mockOutcome, SAMPLES_ENABLED } from "@/lib/verify/mock";
import { LIVE_SAMPLES } from "@/lib/verify/sample-codes";
import type { VerifyOutcome } from "@/lib/verify/types";
import { useI18n } from "@/lib/i18n";
import { noteLine, statusText, TONE } from "@/components/verdict/labels";

const SAMPLES = ["MOCK-VALID", "MOCK-CHANGED", "MOCK-REVOKED", "MOCK-FORGED"] as const;

/** Whether the landing page has anything to show: the MOCK-* demo (local and mock mode) or real sample codes (hosted demo). */
export const HAS_SAMPLES = SAMPLES_ENABLED || LIVE_SAMPLES.length > 0;

/** Hosted demo: no mock data, only links to real certificates that are on the chain (NEXT_PUBLIC_SAMPLE_CODES). */
function LiveSamples() {
  const { t, lang } = useI18n();
  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  return (
    <div className="d-wrap">
      <div className="d-tabs" role="list" aria-label={L("Certifikata të vërteta shembull", "Real sample certificates")}>
        {LIVE_SAMPLES.map((s) => (
          <Link key={s.code} role="listitem" className={`d-tab t-${s.kind ? TONE[s.kind] : "grey"}`} style={{ textDecoration: "none" }} href={`/v/${s.code}`}>
            <i aria-hidden />{s.kind ? `${t(`verdict.${s.kind}`)} · ` : ""}<span className="u-mono">{s.code}</span>
          </Link>
        ))}
      </div>
      <p className="u-muted" style={{ textAlign: "center", margin: "6px 0 0", fontSize: 13.5 }}>{L("Këto janë certifikata të vërteta në zinxhirin e kësaj demoje. Hapni njërën për të parë kontrollin e plotë.", "These are real certificates on this demo's chain. Open one to see the full check.")}</p>
    </div>
  );
}

export function VerifyDemo() {
  return SAMPLES_ENABLED ? <MockDemo /> : <LiveSamples />;
}

function MockDemo() {
  const { t, time, lang } = useI18n();
  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  const [code, setCode] = useState<(typeof SAMPLES)[number]>("MOCK-VALID");
  const [step, setStep] = useState(0); // 0..3 checks running, 4 = verdict
  const [res, setRes] = useState<VerifyOutcome | null>(null);
  const timers = useRef<number[]>([]);

  const label: Record<(typeof SAMPLES)[number], string> = useMemo(() => ({
    "MOCK-VALID": t("verdict.valid"), "MOCK-CHANGED": t("verdict.changed"), "MOCK-REVOKED": t("verdict.revoked"), "MOCK-FORGED": t("verdict.forged"),
  }), [t]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setRes(null); setStep(0);
    const out = mockOutcome(code);
    const fast = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = fast ? 0 : 520;
    timers.current = [1, 2, 3, 4].map((s) => window.setTimeout(() => { setStep(s); if (s === 4) setRes(out); }, d * s));
    return () => timers.current.forEach(clearTimeout);
  }, [code]);

  const tone = res ? TONE[res.verdict] : "grey";
  const found = (res?.advanced.certVersions.length ?? 1) > 0;
  const chainOk = res ? res.advanced.certVersions.every((v) => v.chainOk) : true;
  const STEPS = [
    { icon: Database, t: t("verify.step.record") },
    { icon: Fingerprint, t: t("verify.step.hash") },
    { icon: Blocks, t: t("verify.step.chain") },
  ];
  const stateOf = (i: number) => (step <= i ? (step === i ? "run" : "wait") : i === 2 && res && (!found || !chainOk) ? "bad" : "ok");
  // "School today" is not part of the verdict: like SchoolNotice on /v (#82), it goes in an amber notice above it,
  // never as a plain line under a green result.
  const lines = res ? res.notes.filter((n) => n.key !== "checked_record" && n.key !== "checked_pdf" && n.key !== "issuer_today") : [];
  const today = res?.issuerStatusToday;
  const schoolNotice = res && res.verdict === "valid" && res.issuerStatusOnDay === "accredited" && today && today !== "accredited"
    ? (today === "suspended" ? t("notice.school.suspended") : t("notice.school.other", { status: statusText(t, today) }))
    : null;
  const Icon = tone === "green" ? ShieldCheck : tone === "amber" ? ShieldAlert : ShieldX;

  return (
    <div className="d-wrap">
      <div className="d-tabs" role="tablist" aria-label={L("Zgjidhni një shembull", "Choose a sample")}>
        {SAMPLES.map((c) => (
          <button key={c} role="tab" aria-selected={code === c} className={`d-tab t-${TONE[c === "MOCK-VALID" ? "valid" : c === "MOCK-CHANGED" ? "changed" : c === "MOCK-REVOKED" ? "revoked" : "forged"]}`} onClick={() => setCode(c)}>
            <i aria-hidden />{label[c]}
          </button>
        ))}
      </div>
      <div className="d-panel" role="tabpanel">
        <div className="d-left">
          <div className="d-code"><span>{L("Kodi", "Code")}</span><b className="u-mono">{code}</b></div>
          <ol className="d-steps">
            {STEPS.map((s, i) => {
              const st = stateOf(i);
              return (
                <li key={i} className={st}>
                  <span className="ic">{st === "ok" ? <Check size={15} strokeWidth={3} /> : st === "bad" ? <X size={15} strokeWidth={3} /> : st === "run" ? <span className="d-spin" /> : <s.icon size={15} />}</span>
                  <span>{s.t}</span>
                </li>
              );
            })}
          </ol>
          <p className="d-note">{L("Motori i vërtetë i verifikimit, mbi shembuj demo që vijnë me aplikacionin.", "The real verification engine, on demo samples that ship with the app.")}</p>
        </div>
        <div className={`d-result tone-${tone} ${res ? "show" : ""}`} aria-live="polite">
          {res ? (
            <>
              {schoolNotice && <p className="d-notice" role="note"><TriangleAlert size={16} aria-hidden /><span>{schoolNotice}</span></p>}
              <span className="d-ico"><Icon size={30} /></span>
              <h3>{t(`verdict.${res.verdict}`)}</h3>
              <p>{t(`verdict.${res.verdict}.line`, { issuer: res.issuerName ?? "—" })}</p>
              {lines.length > 0 && <ul>{lines.slice(0, 2).map((n, i) => <li key={i}>{noteLine(n, t, time)}</li>)}</ul>}
              <dl>
                {res.programme && <><dt>{t("field.programme")}</dt><dd>{res.programme}</dd></>}
                <dt>{t("field.issuer")}</dt><dd>{res.issuerName ?? "—"}</dd>
                <dt>{t("history.title")}</dt><dd>{res.versions.length}</dd>
              </dl>
              {SAMPLES_ENABLED && <Link className="u-btn ghost small" href={`/v/${code}`}>{L("Hap rezultatin e plotë", "Open the full result")}<ArrowRight size={14} className="arrow" aria-hidden /></Link>}
            </>
          ) : (
            <div className="d-wait"><Minus size={20} aria-hidden /><span>{t("verify.checking")}</span></div>
          )}
        </div>
      </div>
    </div>
  );
}
