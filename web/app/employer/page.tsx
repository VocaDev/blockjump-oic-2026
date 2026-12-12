"use client";
// T6 (Tringa): upload a CSV (code,holder_name) → per-row verdict + name match → saved check → CSV export.
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type { BulkCheckResult } from "@/lib/api/types";
import { BadgeCheck, Download, FileSpreadsheet, Play, Rows3, Sparkles, TriangleAlert } from "lucide-react";
import { Kpi } from "../issuer/_ui/viz";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../issuer/_ui/hooks";
import { dataRows, download, EXAMPLE_CSV, requestCsv, toCsv } from "./csv";
import { RowsTable, summary } from "./RowsTable";

const MAX_ROWS = 500;

export default function BulkCheckPage() {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<BulkCheckResult | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const rows = useMemo(() => dataRows(text), [text]);

  useEffect(() => {
    document.title = `${t("emp.nav.check")} · Ura`;
  }, [t]);

  async function run() {
    setErr("");
    if (rows.length === 0 || rows.every((r) => !r.code)) return setErr(t("emp.check.empty"));
    if (rows.length > MAX_ROWS) return setErr(t("emp.check.tooMany", { max: MAX_ROWS }));
    setBusy(true);
    try {
      setRes(await api.bulkCheck(requestCsv(rows)));
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const s = res ? summary(res.rows) : null;
  return (
    <>
      <p className="u-eyebrow">{t("emp.title")}</p>
      <h1 className="u-h1">{t("emp.nav.check")}</h1>
      <p className="u-sub">{t("emp.check.intro")}</p>
      <section className="u-card">
        <div className="u-row" style={{ marginBottom: 10 }}>
          <input
            ref={file}
            type="file"
            accept=".csv,text/csv,text/plain"
            hidden
            data-testid="csv-input"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) {
                setText(await f.text());
                setRes(null);
              }
            }}
          />
          <button className="u-btn ghost" type="button" onClick={() => file.current?.click()}><FileSpreadsheet size={16} aria-hidden /> {t("emp.check.file")}</button>
          <button className="u-btn ghost small" type="button" onClick={() => { setText(EXAMPLE_CSV); setRes(null); }}><Sparkles size={14} aria-hidden /> {t("emp.check.example")}</button>
        </div>
        <label htmlFor="csv" className="u-muted" style={{ display: "block", marginBottom: 4 }}>{t("emp.check.paste")}</label>
        <textarea
          id="csv"
          className="u-textarea u-mono"
          value={text}
          onChange={(e) => { setText(e.target.value); setRes(null); }}
          placeholder={"code,holder_name\nURA-7K2M-9QXD,Arta K."}
          spellCheck={false}
        />
        {err && <p className="u-alert err" role="alert">{err}</p>}
        <div className="u-row" style={{ marginTop: 10 }}>
          <button className="u-btn primary" onClick={run} disabled={busy || rows.length === 0}>
            {busy ? <><span className="u-spinner" aria-hidden />{t("emp.check.running")}</> : <><Play size={16} aria-hidden /> {t("emp.check.run", { n: rows.length })}</>}
          </button>
        </div>
      </section>

      {res && s && (
        <section className="u-card" aria-live="polite">
          <div className="u-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
            <Kpi icon={Rows3} tone="dark" label={t("emp.stat.rows")} value={s.n} />
            <Kpi icon={BadgeCheck} tone="ok" label={t("emp.stat.ok")} value={s.valid} share={s.n ? s.valid / s.n : 0} />
            <Kpi icon={TriangleAlert} tone={s.problems ? "err" : "blue"} label={t("emp.stat.problems")} value={s.problems} share={s.n ? s.problems / s.n : 0} />
          </div>
          <div className="u-row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
            <div>
              <strong>{t("emp.check.summary", s)}</strong>
              <div className="u-muted" style={{ margin: 0 }}>{t("emp.check.saved", { id: res.checkId })}</div>
            </div>
            <button className="u-btn ghost small" onClick={() => download(`${res.checkId}.csv`, toCsv(res.rows))}><Download size={14} aria-hidden /> {t("emp.check.export")}</button>
          </div>
          <RowsTable rows={res.rows} />
        </section>
      )}
    </>
  );
}
