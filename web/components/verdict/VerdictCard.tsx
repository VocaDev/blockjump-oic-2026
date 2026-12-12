"use client";
// T1 (Tringa): the big coloured result, what was checked, the facts under it, and the version history.
// Everything shown here comes from the real check result: nothing is invented when a value is missing.
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Blocks, Building2, CalendarDays, Clock, Database, Fingerprint, GraduationCap, Hash, RefreshCw,
  ShieldAlert, ShieldCheck, ShieldQuestion, ShieldX, TriangleAlert, Check, X, Minus,
} from "lucide-react";
import { isVerified } from "@/lib/issuers/details";
import { useI18n } from "@/lib/i18n";
import type { VerifyError, VerifyOutcome } from "@/lib/verify/types";
import { TONE, isFileOnly, isRed, isTrusted, isUnknown, noteLine, statusText, verdictKey, type Tone } from "./labels";
import "./verdict.css";

const VERDICT_ICON: Record<Tone, ReactNode> = {
  green: <ShieldCheck size={30} strokeWidth={2.2} />,
  amber: <ShieldAlert size={30} strokeWidth={2.2} />,
  red: <ShieldX size={30} strokeWidth={2.2} />,
  grey: <ShieldQuestion size={30} strokeWidth={2.2} />,
};

export function VerdictCard({ r, fileOther = false }: { r: VerifyOutcome; fileOther?: boolean }) {
  const { t, time } = useI18n();
  const tone = TONE[r.verdict];
  const lines = r.notes.filter((n) => n.key !== "checked_record" && n.key !== "checked_pdf");
  const unknown = isUnknown(r); // nothing was registered: the headline says it, no list and no "drop the PDF below"
  const checked = unknown ? undefined : r.notes.find((n) => n.key === "checked_record" || n.key === "checked_pdf");
  return (
    <section className={`vr-verdict vr-${tone}`} aria-live="polite" data-verdict={r.verdict}>
      <span className="vr-icon" aria-hidden>{VERDICT_ICON[tone]}</span>
      <div style={{ minWidth: 0 }}>
        <span className="vr-chip">{r.code}</span>
        <h1>{t(`verdict.${verdictKey(r, fileOther)}`)}</h1>
        <p>{t(`verdict.${verdictKey(r, fileOther)}.line`, { issuer: r.issuerName ?? "—" })}</p>
        {!unknown && lines.length > 0 && (
          <ul>
            {lines.map((n, i) => (
              <li key={i}>{n.key === "pdf_no_match" && fileOther ? t("note.pdf_other") : noteLine(n, t, time)}</li>
            ))}
          </ul>
        )}
        {checked && <p className="vr-checked" style={{ marginTop: 12 }}>{noteLine(checked, t, time)}</p>}
      </div>
    </section>
  );
}

/** Three steps of the check, each state taken from the result (record found, hashes, chain match). */
export function ProofStrip({ r }: { r: VerifyOutcome }) {
  const { t } = useI18n();
  const versions = r.advanced.certVersions;
  const found = versions.length > 0;
  const allOk = found && versions.every((v) => v.chainOk);
  const latest = versions[versions.length - 1];
  const mock = r.advanced.mockChain;
  // a red record verdict: only what really ran, nothing green that contradicts the headline
  const failed = r.verdict === "forged" && !isFileOnly(r);
  // only the dropped file differs: the record is intact, but a red verdict gets no green tick, and the file step failed
  const fileOnly = isFileOnly(r);
  const red = isRed(r);
  const chainState = !found ? "na" : failed || !allOk ? "bad" : red ? "neutral" : "ok";
  const passed = red ? "neutral" : "ok"; // true steps stay visible under a red verdict, never as a green tick
  const icon = (s: string) => (s === "ok" ? <Check size={16} strokeWidth={3} /> : s === "bad" ? <X size={16} strokeWidth={3} /> : <Minus size={16} strokeWidth={3} />);
  return (
    <ul className="vr-proof" aria-label={t("adv.title")}>
      <li className={found && !failed ? passed : "na"}>
        <span className="ic" aria-hidden>{found ? <Database size={16} /> : icon("na")}</span>
        <span style={{ minWidth: 0 }}>
          <b>{found ? t("proof.record") : t("proof.record.none")}</b>
          {found && <small>{t("proof.record.d", { n: versions.length })}</small>}
        </span>
      </li>
      <li className={fileOnly ? "bad" : found && !failed ? passed : "na"}>
        <span className="ic" aria-hidden>{fileOnly ? icon("bad") : found && !failed ? <Fingerprint size={16} /> : icon("na")}</span>
        <span style={{ minWidth: 0 }}>
          <b>{fileOnly ? t("proof.hash.bad") : found ? t("proof.hash") : t("proof.hash.na")}</b>
          {found && <small>{fileOnly ? t("proof.hash.bad.d") : t("proof.hash.d")}</small>}
        </span>
      </li>
      <li className={chainState}>
        <span className="ic" aria-hidden>{chainState === "ok" || chainState === "neutral" ? <Blocks size={16} /> : icon(chainState)}</span>
        <span style={{ minWidth: 0 }}>
          <b>{chainState === "ok" || chainState === "neutral" ? t("proof.chain") : chainState === "bad" ? t("proof.chain.bad") : t("proof.chain.na")}</b>
          {found && latest && (
            <small>{mock ? t("proof.chain.mock") : t("proof.chain.d", { id: r.chain.chainId, block: latest.blockNumber })}</small>
          )}
        </span>
      </li>
    </ul>
  );
}

export function ErrorCard({ e, onRetry }: { e: VerifyError; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <section className="vr-verdict vr-grey" role="alert" data-verdict="error">
      <span className="vr-icon" aria-hidden>{VERDICT_ICON.grey}</span>
      <div style={{ minWidth: 0 }}>
        <h1>{t(`err.${e.error}.title`)}</h1>
        <p>{t(`err.${e.error}.body`)}</p>
        <details style={{ marginTop: 10, fontSize: 13 }}>
          <summary style={{ cursor: "pointer" }}>{t("err.details")}</summary>
          <span className="vr-mono">{e.message}</span>
        </details>
        {onRetry && (
          <button className="vr-btn small" style={{ marginTop: 12 }} onClick={onRetry}>
            <RefreshCw size={14} aria-hidden /> {t("verify.again")}
          </button>
        )}
      </div>
    </section>
  );
}

function Field({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{icon}{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function FactsCard({ r, issuerId }: { r: VerifyOutcome; issuerId?: string | null }) {
  const { t, time, day } = useI18n();
  if (r.verdict === "forged" && !r.recordedAt) return null; // nothing trustworthy to show
  const todayDiffers = r.issuerStatusToday && r.issuerStatusToday !== r.issuerStatusOnDay;
  const s = 14;
  return (
    <section className="vr-card">
      <h2><GraduationCap size={18} aria-hidden /> {t("facts.title")}</h2>
      <dl className="vr-dl cols">
        <Field icon={<Hash size={s} aria-hidden />} label={t("field.code")}><span className="vr-code">{r.code}</span></Field>
        {r.programme && <Field icon={<GraduationCap size={s} aria-hidden />} label={t("field.programme")}>{r.programme}</Field>}
        {r.issuedOn && <Field icon={<CalendarDays size={s} aria-hidden />} label={t("field.issuedOn")}>{day(r.issuedOn)}</Field>}
        {r.expiresOn && <Field icon={<CalendarDays size={s} aria-hidden />} label={t("field.expiresOn")}>{day(r.expiresOn)}</Field>}
        <Field icon={<Clock size={s} aria-hidden />} label={t("field.recordedAt")}>{time(r.recordedAt)}</Field>
        <Field icon={<Building2 size={s} aria-hidden />} label={t("field.issuer")}>{issuerId && r.issuerName ? <Link className="vr-link" href={`/s/${encodeURIComponent(issuerId)}`}>{r.issuerName}</Link> : (r.issuerName ?? "—")}</Field>
        <Field icon={<ShieldCheck size={s} aria-hidden />} label={t("field.issuerOnDay")}><span className="vr-cap">{statusText(t, r.issuerStatusOnDay)}</span></Field>
        {todayDiffers && (
          <Field icon={<ShieldAlert size={s} aria-hidden />} label={t("field.issuerToday")}>
            <span className="vr-cap">{statusText(t, r.issuerStatusToday)}</span>
            {r.issuerTodaySince ? ` · ${time(r.issuerTodaySince)}` : ""}
          </Field>
        )}
      </dl>
    </section>
  );
}

const STATUS_TONE: Record<string, string> = { active: "#079455", revoked: "#d92d20" };
const NEUTRAL_DOT = "#8a93ad";

export function VersionsCard({ r }: { r: VerifyOutcome }) {
  const { t, time } = useI18n();
  if (r.versions.length === 0) return null;
  const neutral = !isTrusted(r) || isRed(r); // a red verdict (or a record that failed the check) shows no green here

  return (
    <section className="vr-card">
      <h2><Clock size={18} aria-hidden /> {t("history.title")}</h2>
      <ol className="vr-timeline">
        {[...r.versions].reverse().map((v) => (
          <li key={v.n} style={{ ["--tone" as string]: v.status === "revoked" ? STATUS_TONE.revoked : neutral ? NEUTRAL_DOT : (STATUS_TONE[v.status] ?? "#dc6803") }}>
            <span className="dot" aria-hidden />
            <div className="head">
              <strong>{t("history.v", { n: v.n })}</strong>
              <span className={`vr-badge ${v.status === "revoked" ? "red" : neutral ? "grey" : v.status === "active" ? "green" : "amber"}`}>{statusText(t, v.status)}</span>
              {v.reason ? <span>{v.reason}</span> : null}
            </div>
            <div className="meta">
              <span>{t("history.recorded", { at: time(v.recordedAt) })}</span>
              <span className={!v.chainOk ? "vr-bad" : neutral ? "" : "vr-ok"}>
                {v.chainOk ? <Check size={14} strokeWidth={3} aria-hidden /> : <X size={14} strokeWidth={3} aria-hidden />}
                {v.chainOk ? t("history.chainOk") : t("history.chainBad")}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Valid certificate, but the school is no longer in good standing today: an amber heads-up above the facts, verdict unchanged. */
export function SchoolNotice({ r }: { r: VerifyOutcome }) {
  const { t } = useI18n();
  const today = r.issuerStatusToday;
  if (r.verdict !== "valid" || !isVerified(r.issuerStatusOnDay) || !today || isVerified(today)) return null;
  return (
    <div className="vr-banner" role="note" data-testid="school-notice">
      <TriangleAlert size={16} aria-hidden />
      <span>{today === "suspended" ? t("notice.school.suspended") : t("notice.school.other", { status: statusText(t, today) })}</span>
    </div>
  );
}
