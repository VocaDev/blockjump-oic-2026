"use client";
// T1/T5 (Tringa): the Advanced panel. Chain data lives here, never in the headline (plan: Z15 §7).
import { useI18n } from "@/lib/i18n";
import type { AdvancedVersion, VerifyOutcome } from "@/lib/verify/types";
import { statusText } from "./labels";

const EXPLORER_ENV = process.env.NEXT_PUBLIC_EXPLORER_BASE || "";

function Versions({ title, rows }: { title: string; rows: AdvancedVersion[] }) {
  const { t, time } = useI18n();
  if (rows.length === 0) return null;
  return (
    <>
      <h3 style={{ fontSize: 14, margin: "14px 0 4px" }}>{title}</h3>
      <div className="vr-table-wrap">
        <table className="vr-table stack">
          <thead>
            <tr>
              <th>{t("adv.col.v")}</th>
              <th>{t("adv.col.status")}</th>
              <th>{t("adv.col.block")}</th>
              <th>{t("adv.col.time")}</th>
              <th>{t("adv.col.sha")}</th>
              <th>{t("adv.col.chain")}</th>
              <th>{t("adv.col.ok")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.n}>
                <td data-label={t("adv.col.v")}>{v.n}</td>
                <td data-label={t("adv.col.status")}>{statusText(t, v.status)}</td>
                <td data-label={t("adv.col.block")} className="vr-mono">{v.blockNumber}</td>
                <td data-label={t("adv.col.time")}>{v.blockTime ? time(v.blockTime) : t("adv.none")}</td>
                <td data-label={t("adv.col.sha")} className="vr-mono">{v.sha256}</td>
                <td data-label={t("adv.col.chain")} className="vr-mono">{v.chainChecksum ?? t("adv.none")}</td>
                <td data-label={t("adv.col.ok")} className={v.chainOk ? "vr-ok" : "vr-bad"}>{v.chainOk ? "✓" : "✕"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function AdvancedPanel({ r, bundleUrl, open = false }: { r: VerifyOutcome; bundleUrl?: string; open?: boolean }) {
  const { t } = useI18n();
  const a = r.advanced;
  const explorer = EXPLORER_ENV && r.chain.certContract ? `${EXPLORER_ENV.replace(/\/+$/, "")}/address/${r.chain.certContract}` : r.chain.explorerUrl;
  return (
    <details className="vr-card vr-adv" open={open}>
      <summary>{t("adv.title")}</summary>
      <p className="vr-hint" style={{ marginTop: 0 }}>{t("adv.intro")}</p>
      <dl className="vr-dl">
        {a.certTarId && (
          <>
            <dt>{t("adv.certTar")}</dt>
            <dd className="vr-mono">{a.certTarId}</dd>
          </>
        )}
        {r.chain.certContract && (
          <>
            <dt>{t("adv.contract")}</dt>
            <dd className="vr-mono">{r.chain.certContract}</dd>
          </>
        )}
        {a.issuerTarId && (
          <>
            <dt>{t("adv.issuerTar")}</dt>
            <dd className="vr-mono">{a.issuerTarId}</dd>
          </>
        )}
        <dt>{t("adv.chainId")}</dt>
        <dd className="vr-mono">{r.chain.chainId || t("adv.none")}</dd>
        {a.ownerAddress && (
          <>
            <dt>{t("adv.owner")}</dt>
            <dd className="vr-mono">{a.ownerAddress}</dd>
          </>
        )}
        <dt>{t("adv.rpc")}</dt>
        <dd>
          <span className="vr-mono">{a.rpc || t("adv.none")}</span>
          <br />
          <span className={r.chain.viaProxy ? "vr-bad" : "vr-hint"} style={{ fontSize: 12 }}>
            {r.chain.viaProxy ? t("adv.viaProxy") : a.mockChain ? t("adv.source.mock") : t("adv.direct")}
          </span>
        </dd>
        <dt>{t("adv.source")}</dt>
        <dd>{t(`adv.source.${a.recordSource}`)}</dd>
      </dl>
      <Versions title={t("adv.certVersions")} rows={a.certVersions} />
      <Versions title={t("adv.issuerVersions")} rows={a.issuerVersions} />
      <div className="vr-row">
        {explorer && (
          <a className="vr-btn ghost small" href={explorer} target="_blank" rel="noopener noreferrer">
            {t("adv.explorer")} ↗
          </a>
        )}
        {bundleUrl && (
          <a className="vr-btn ghost small" href={bundleUrl} download>
            {t("adv.bundle")}
          </a>
        )}
      </div>
    </details>
  );
}
