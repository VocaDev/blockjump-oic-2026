"use client";
// T1 (Tringa): the big coloured result, the facts under it, and the version history.
import { useI18n } from "@/lib/i18n";
import type { VerifyError, VerifyOutcome } from "@/lib/verify/types";
import { ICON, TONE, noteLine, statusText } from "./labels";
import "./verdict.css";

export function VerdictCard({ r }: { r: VerifyOutcome }) {
  const { t, time } = useI18n();
  const tone = TONE[r.verdict];
  const lines = r.notes.filter((n) => n.key !== "checked_record" && n.key !== "checked_pdf");
  const checked = r.notes.find((n) => n.key === "checked_record" || n.key === "checked_pdf");
  return (
    <section className={`vr-verdict vr-${tone}`} aria-live="polite" data-verdict={r.verdict}>
      <span className="vr-icon" aria-hidden>{ICON[tone]}</span>
      <div style={{ minWidth: 0 }}>
        <h1>{t(`verdict.${r.verdict}`)}</h1>
        <p>{t(`verdict.${r.verdict}.line`, { issuer: r.issuerName ?? "—" })}</p>
        {lines.length > 0 && (
          <ul>
            {lines.map((n, i) => (
              <li key={i}>{noteLine(n, t, time)}</li>
            ))}
          </ul>
        )}
        {checked && <p className="vr-checked" style={{ marginTop: 10 }}>{noteLine(checked, t, time)}</p>}
      </div>
    </section>
  );
}

export function ErrorCard({ e, onRetry }: { e: VerifyError; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <section className="vr-verdict vr-grey" role="alert" data-verdict="error">
      <span className="vr-icon" aria-hidden>{ICON.grey}</span>
      <div style={{ minWidth: 0 }}>
        <h1>{t(`err.${e.error}.title`)}</h1>
        <p>{t(`err.${e.error}.body`)}</p>
        <details style={{ marginTop: 8, fontSize: 13 }}>
          <summary>{t("err.details")}</summary>
          <span className="vr-mono">{e.message}</span>
        </details>
        {onRetry && (
          <button className="vr-btn small" style={{ marginTop: 10 }} onClick={onRetry}>
            {t("verify.again")}
          </button>
        )}
      </div>
    </section>
  );
}

export function FactsCard({ r }: { r: VerifyOutcome }) {
  const { t, time, day } = useI18n();
  if (r.verdict === "forged" && !r.recordedAt) return null; // nothing trustworthy to show
  const todayDiffers = r.issuerStatusToday && r.issuerStatusToday !== r.issuerStatusOnDay;
  return (
    <section className="vr-card">
      <dl className="vr-dl">
        <dt>{t("field.code")}</dt>
        <dd className="vr-mono" style={{ fontSize: 14 }}>{r.code}</dd>
        {r.programme && (
          <>
            <dt>{t("field.programme")}</dt>
            <dd>{r.programme}</dd>
          </>
        )}
        {r.issuedOn && (
          <>
            <dt>{t("field.issuedOn")}</dt>
            <dd>{day(r.issuedOn)}</dd>
          </>
        )}
        <dt>{t("field.recordedAt")}</dt>
        <dd>{time(r.recordedAt)}</dd>
        <dt>{t("field.issuer")}</dt>
        <dd>{r.issuerName ?? "—"}</dd>
        <dt>{t("field.issuerOnDay")}</dt>
        <dd>{statusText(t, r.issuerStatusOnDay)}</dd>
        {todayDiffers && (
          <>
            <dt>{t("field.issuerToday")}</dt>
            <dd>
              {statusText(t, r.issuerStatusToday)}
              {r.issuerTodaySince ? ` · ${time(r.issuerTodaySince)}` : ""}
            </dd>
          </>
        )}
      </dl>
    </section>
  );
}

export function VersionsCard({ r }: { r: VerifyOutcome }) {
  const { t, time } = useI18n();
  if (r.versions.length === 0) return null;
  return (
    <section className="vr-card">
      <h2>{t("history.title")}</h2>
      <ol className="vr-versions">
        {[...r.versions].reverse().map((v) => (
          <li key={v.n}>
            <strong>{t("history.v", { n: v.n })}</strong> · {statusText(t, v.status)}
            {v.reason ? ` · ${v.reason}` : ""}
            <div className="meta">
              {t("history.recorded", { at: time(v.recordedAt) })} ·{" "}
              <span className={v.chainOk ? "vr-ok" : "vr-bad"}>{v.chainOk ? `✓ ${t("history.chainOk")}` : `✕ ${t("history.chainBad")}`}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
