"use client";
// T6 (Tringa): one saved check, with its input and a CSV export.
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api/client";
import type { SavedCheck } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../../../issuer/_ui/hooks";
import { download, toCsv } from "../../csv";
import { RowsTable, summary } from "../../RowsTable";
import { ReceiptBox } from "../../ReceiptBox";

export default function SavedCheckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, time } = useI18n();
  const [c, setC] = useState<SavedCheck | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    document.title = `${id} · Ura`;
    api.getCheck(id).then(setC, (e) => setErr(e instanceof ApiError && e.status === 404 ? t("emp.history.notFound") : errorText(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <>
      <Link className="u-back" href="/employer/history">← {t("emp.history.back")}</Link>
      <h1 className="u-h1" style={{ marginTop: 10 }}>{id}</h1>
      {err && <p className="u-alert err" role="alert">{err}</p>}
      {!c && !err && <p className="u-muted"><span className="u-spinner" aria-hidden />{t("emp.loading")}</p>}
      {c && (
        <>
          <p className="u-sub">{time(c.createdAt)} · {t("emp.check.summary", summary(c.rows))}</p>
          <section className="u-card">
            <div className="u-row" style={{ justifyContent: "flex-end", marginBottom: 6 }}>
              <button className="u-btn ghost small" onClick={() => download(`${c.checkId}.csv`, toCsv(c.rows))}>{t("emp.check.export")}</button>
            </div>
            <ReceiptBox checkId={c.checkId} receipt={c.receipt} onChange={(receipt) => setC({ ...c, receipt })} />
            <RowsTable rows={c.rows} />
          </section>
          <details className="u-card">
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>{t("emp.history.input")}</summary>
            <pre className="vr-mono" style={{ whiteSpace: "pre-wrap", margin: "8px 0 0" }}>{c.inputCsv}</pre>
          </details>
        </>
      )}
    </>
  );
}
