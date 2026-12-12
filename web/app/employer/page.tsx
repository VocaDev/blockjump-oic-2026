"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type { BulkCheckResult } from "@/lib/api/types";
import type { SelectedDocument } from "@/lib/checks/documents";
import { MAX_FILES, MAX_ROWS } from "@/lib/checks/input";
import { BadgeCheck, Download, FileSpreadsheet, Play, Rows3, Sparkles, TriangleAlert } from "lucide-react";
import { Kpi } from "../issuer/_ui/viz";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../issuer/_ui/hooks";
import { csvProblem, dataRows, download, duplicateCodes, EXAMPLE_CSV, toCsv } from "./csv";
import { RowsTable, summary } from "./RowsTable";
import { ReceiptBox } from "./ReceiptBox";

export default function BulkCheckPage() {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<SelectedDocument[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<BulkCheckResult | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const problem = useMemo(() => (text.trim() ? csvProblem(text) : null), [text]);
  const all = useMemo(() => (problem ? [] : dataRows(text)), [text, problem]);
  const dups = useMemo(() => duplicateCodes(all), [all]);
  // a code repeated in the list is checked once (the note under the box says which)
  const rows = useMemo(() => {
    const seen = new Set<string>();
    return all.filter((r) => {
      const k = r.code.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!k) return true;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [all]);

  useEffect(() => {
    document.title = `${t("emp.nav.check")} · Ura`;
  }, [t]);

  async function run() {
    setErr("");
    if (problem) return setErr(t("emp.check.noCodeColumn"));
    if (rows.length === 0 && !files.length) return setErr(t("emp.check.empty"));
    if (rows.length > MAX_ROWS) return setErr(t("emp.check.tooMany", { max: MAX_ROWS }));
    setBusy(true);
    try {
      const batch = [...rows];
      if (files.length) {
        const { documentRows } = await import("@/lib/checks/documents");
        for (const entry of files) {
          batch.push(...await documentRows(entry, async hash => (await api.publicPdfCodes(hash)).codes));
          if (batch.length > MAX_ROWS) return setErr(t("emp.check.tooMany", { max: MAX_ROWS }));
        }
      }
      setRes(await api.bulkCheck(batch));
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
            accept=".csv,.docx,.xlsx,.pdf"
            multiple
            hidden
            data-testid="csv-input"
            onChange={(e) => {
              const additions = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length + additions.length > MAX_FILES) return setErr(t("emp.check.fileLimit", {max: MAX_FILES}));
              setFiles([...files, ...additions.map(file => ({file, mode: "certificate" as const, code: ""}))]);
              setRes(null);
              setErr("");
            }}
          />
          <button className="u-btn ghost" type="button" disabled={busy} onClick={() => file.current?.click()}><FileSpreadsheet size={16} aria-hidden /> {t("emp.check.file")}</button>
          {process.env.NEXT_PUBLIC_API_MOCK === "1" && <button className="u-btn ghost small" type="button" onClick={() => { setText(EXAMPLE_CSV); setRes(null); }}><Sparkles size={14} aria-hidden /> {t("emp.check.example")}</button>}
        </div>
        {files.length > 0 && <ul style={{ listStyle: "none", margin: "0 0 12px", padding: 0 }}>
          {files.map((entry, i) => {
            const update = (patch: Partial<SelectedDocument>) => {
              setFiles(files.map((f, index) => index === i ? {...f, ...patch} : f));
              setRes(null);
            };
            return <li key={i} className="u-row" style={{ gap: 14, padding: "10px 0", borderBottom: "1px solid var(--line)", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{overflowWrap:"anywhere"}}>{entry.file.name}</strong>
                {/\.pdf$/i.test(entry.file.name) && <div className="u-row" style={{marginTop: 6, gap: 8}}>
                  <select className="u-select" style={{ width: "auto", minHeight: 34, padding: "0 10px", fontSize: 13 }} aria-label={t("emp.check.pdfMode", {file: entry.file.name})}
                    value={entry.mode} disabled={busy} onChange={e => update({mode: e.target.value as SelectedDocument["mode"]})}>
                    <option value="certificate">{t("emp.check.certificate")}</option>
                    <option value="reference">{t("emp.check.reference")}</option>
                  </select>
                  {entry.mode === "certificate" && <input className="u-input" style={{maxWidth: 250, fontSize: 13, padding: 7}}
                    aria-label={t("emp.check.knownCode", {file: entry.file.name})} placeholder={t("emp.check.optionalCode")}
                    value={entry.code} disabled={busy} maxLength={120} onChange={e => update({code: e.target.value})} />}
                </div>}
              </div>
              <button type="button" className="u-btn ghost small" disabled={busy} aria-label={t("emp.check.remove", {file: entry.file.name})}
                onClick={() => {setFiles(files.filter((_, index) => index !== i)); setRes(null);}}>{t("pdf.clear")}</button>
            </li>;
          })}
        </ul>}
        <label htmlFor="csv" className="u-muted" style={{ display: "block", marginBottom: 4 }}>{t("emp.check.paste")}</label>
        <textarea
          id="csv"
          className="u-textarea u-mono"
          value={text}
          disabled={busy}
          maxLength={200000}
          onChange={(e) => { setText(e.target.value); setRes(null); }}
          placeholder={"code,holder_name\nURA-7K2M-9QXD,Arta K."}
          spellCheck={false}
        />
        {problem && !err && <p className="u-alert err" role="alert">{t("emp.check.noCodeColumn")}</p>}
        {dups.length > 0 && <p className="u-muted" role="status" style={{ margin: "8px 0 0" }}>{t("emp.check.duplicates", { n: dups.length, codes: dups.slice(0, 5).join(", ") + (dups.length > 5 ? ", …" : "") })}</p>}
        {err && <p className="u-alert err" role="alert">{err}</p>}
        <div className="u-row" style={{ marginTop: 10 }}>
          <button className="u-btn primary" onClick={run} disabled={busy || !!problem || (!rows.length && !files.length)}>
            {busy ? <><span className="u-spinner" aria-hidden />{t("emp.check.running")}</> : <><Play size={16} aria-hidden /> {files.length ? t("emp.check.runFiles") : t("emp.check.run", { n: rows.length })}</>}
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
          <ReceiptBox checkId={res.checkId} receipt={res.receipt} onChange={(receipt) => setRes({ ...res, receipt })} />
          <RowsTable rows={res.rows} />
        </section>
      )}
    </>
  );
}
