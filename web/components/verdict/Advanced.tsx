"use client";
// T1/T5 (Tringa): the Advanced panel. Chain data lives here, never in the headline (plan: Z15 §7).
import { useState } from "react";
import { Check, ChevronDown, Copy, Download, ExternalLink, X, Cpu } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { AdvancedVersion, VerifyOutcome } from "@/lib/verify/types";
import { isRed, statusText } from "./labels";

const EXPLORER_ENV = process.env.NEXT_PUBLIC_EXPLORER_BASE || "";

function Versions({ title, rows, red = false }: { title: string; rows: AdvancedVersion[]; red?: boolean }) {
  const { t, time } = useI18n();
  if (rows.length === 0) return null;
  return (
    <>
      <h3>{title}</h3>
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
                <td data-label={t("adv.col.ok")} className={v.chainOk ? (red ? "" : "vr-ok") : "vr-bad"}>{v.chainOk ? <Check size={15} strokeWidth={3} aria-label="ok" /> : <X size={15} strokeWidth={3} aria-label="no" />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Copyable({ value }: { value: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <>
      <span className="vr-mono">{value}</span>
      <button
        type="button"
        className="vr-copy"
        title={done ? t("adv.copied") : t("adv.copy")}
        aria-label={done ? t("adv.copied") : t("adv.copy")}
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          });
        }}
      >
        {done ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
      </button>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function AdvancedPanel({ r, bundleUrl, open = false }: { r: VerifyOutcome; bundleUrl?: string; open?: boolean }) {
  const { t } = useI18n();
  const a = r.advanced;
  const explorer = EXPLORER_ENV && r.chain.certContract ? `${EXPLORER_ENV.replace(/\/+$/, "")}/address/${r.chain.certContract}` : r.chain.explorerUrl;
  return (
    <details className="vr-card vr-adv" open={open}>
      <summary>
        <Cpu size={18} aria-hidden />
        {t("adv.title")}
        <ChevronDown size={18} className="chev" aria-hidden />
      </summary>
      <div className="vr-adv-body">
        <p className="vr-hint" style={{ marginTop: 0, marginBottom: 6 }}>{t("adv.intro")}</p>
        <dl className="vr-dl">
          {a.certTarId && <Row label={t("adv.certTar")}><Copyable value={a.certTarId} /></Row>}
          {r.chain.certContract && <Row label={t("adv.contract")}><Copyable value={r.chain.certContract} /></Row>}
          {a.issuerTarId && <Row label={t("adv.issuerTar")}><Copyable value={a.issuerTarId} /></Row>}
          {r.signature && (
            <Row label={t("adv.sig")}>
              <span className="vr-mono" data-testid="adv-sig">
                {r.signature.keyVersion !== undefined
                  ? t("adv.sig.v", { v: r.signature.keyVersion, fp: r.signature.fingerprint ?? t("adv.none"), iv: r.signature.issuerVersion ?? t("adv.none") })
                  : t("adv.sig.none")}
                {r.signature.custody && ` · ${t(`custody.${r.signature.custody}`)}`}
              </span>
              {r.signature.keyChanged && <><br /><span className="vr-hint" style={{ fontSize: 12 }}>{t("adv.sig.changed")}</span></>}
            </Row>
          )}
          <Row label={t("adv.chainId")}><span className="vr-mono">{r.chain.chainId || t("adv.none")}</span></Row>
          {a.ownerAddress && <Row label={t("adv.owner")}><Copyable value={a.ownerAddress} /></Row>}
          <Row label={t("adv.rpc")}>
            <span className="vr-mono">{a.rpc || t("adv.none")}</span>
            <br />
            <span className={r.chain.viaProxy ? "vr-bad" : "vr-hint"} style={{ fontSize: 12 }}>
              {r.chain.viaProxy ? t("adv.viaProxy") : a.mockChain ? t("adv.source.mock") : t("adv.direct")}
            </span>
          </Row>
          <Row label={t("adv.source")}>{t(`adv.source.${a.recordSource}`)}</Row>
        </dl>
        <Versions title={t("adv.certVersions")} rows={a.certVersions} red={isRed(r)} />
        <Versions title={t("adv.issuerVersions")} rows={a.issuerVersions} red={isRed(r)} />
        <div className="vr-row">
          {explorer && (
            <a className="vr-btn ghost small" href={explorer} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} aria-hidden /> {t("adv.explorer")}
            </a>
          )}
          {bundleUrl && (
            <a className="vr-btn ghost small" href={bundleUrl} download>
              <Download size={14} aria-hidden /> {t("adv.bundle")}
            </a>
          )}
        </div>
      </div>
    </details>
  );
}
