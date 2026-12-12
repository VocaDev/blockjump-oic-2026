"use client";
// The receipt of a saved check: where it is on the chain, or "pending" with a retry button.
// A pending receipt never means the check is lost: the rows above are already saved.
import { useState } from "react";
import { ExternalLink, FileCheck2, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CheckReceipt } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../issuer/_ui/hooks";
import { receiptText } from "./receipt-text";

export function ReceiptBox({ checkId, receipt, onChange }: { checkId: string; receipt?: CheckReceipt; onChange: (r: CheckReceipt) => void }) {
  const { lang, time } = useI18n();
  const x = receiptText(lang);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!receipt) return null;

  async function retry() {
    setBusy(true); setErr("");
    try { onChange(await api.retryReceipt(checkId)); } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  }

  if (receipt.state === "recorded")
    return (
      <div className="u-alert ok" role="status" data-testid="receipt-recorded" style={{ margin: "0 0 12px" }}>
        <b><FileCheck2 size={15} aria-hidden /> {x.recorded}</b>
        <div style={{ marginTop: 4 }}>{x.tar}: <span className="vr-mono">{receipt.tarId}</span></div>
        <div>{x.block}: {time(receipt.blockTime)} · #{receipt.blockNumber}</div>
        {receipt.explorerUrl && <a className="u-link" href={receipt.explorerUrl} target="_blank" rel="noopener noreferrer">{x.explorer} <ExternalLink size={12} aria-hidden /></a>}
        <div className="u-muted" style={{ fontSize: 12.5, marginTop: 4 }}>{x.what}</div>
      </div>
    );

  return (
    <div className="u-alert warn" role="status" data-testid="receipt-pending" style={{ margin: "0 0 12px" }}>
      <b>{x.pending}</b>
      <div>{x.pendingWhy}</div>
      <div className="u-row" style={{ marginTop: 8, gap: 8 }}>
        <button type="button" className="u-btn ghost small" onClick={retry} disabled={busy}>
          <RefreshCw size={14} aria-hidden /> {busy ? x.retrying : x.retry}
        </button>
        {err ? <span role="alert">{err}</span> : receipt.message && <span className="u-muted" style={{ fontSize: 12.5 }}>{receipt.message}</span>}
      </div>
    </div>
  );
}
