"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type { BulkCheckResult } from "@/lib/api/types";
import type { SelectedDocument } from "@/lib/checks/documents";
import { MAX_FILES, MAX_ROWS } from "@/lib/checks/input";
import { Download, FileSpreadsheet, Play, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { errorText } from "../issuer/_ui/hooks";
import { dataRows, download, EXAMPLE_CSV, toCsv } from "./csv";
import { RowsTable, summary } from "./RowsTable";

export default function BulkCheckPage() {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<SelectedDocument[]>([]);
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
      <h1 className="vr-h1">{t("emp.nav.check")}</h1>
      <p className="vr-sub">{t("emp.check.intro")}</p>
      <section className="vr-card">
        <div className="vr-row" style={{ marginBottom: 10 }}>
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
          <button className="vr-btn ghost" type="button" disabled={busy} onClick={() => file.current?.click()}><FileSpreadsheet size={16} aria-hidden /> {t("emp.check.file")}</button>
          {process.env.NEXT_PUBLIC_API_MOCK === "1" && <button className="vr-btn ghost small" type="button" onClick={() => { setText(EXAMPLE_CSV); setRes(null); }}><Sparkles size={14} aria-hidden /> {t("emp.check.example")}</button>}
        </div>
        {files.length > 0 && <ul className="vr-list">
          {files.map((entry, i) => {
            const update = (patch: Partial<SelectedDocument>) => {
              setFiles(files.map((f, index) => index === i ? {...f, ...patch} : f));
              setRes(null);
            };
            return <li key={i}>
              <div className="body">
                <strong style={{overflowWrap:"anywhere"}}>{entry.file.name}</strong>
                {/\.pdf$/i.test(entry.file.name) && <div className="vr-row" style={{marginTop: 6}}>
                  <select className="vr-btn ghost small" aria-label={t("emp.check.pdfMode", {file: entry.file.name})}
                    value={entry.mode} disabled={busy} onChange={e => update({mode: e.target.value as SelectedDocument["mode"]})}>
                    <option value="certificate">{t("emp.check.certificate")}</option>
                    <option value="reference">{t("emp.check.reference")}</option>
                  </select>
                  {entry.mode === "certificate" && <input className="vr-input" style={{maxWidth: 250, fontSize: 13, padding: 7}}
                    aria-label={t("emp.check.knownCode", {file: entry.file.name})} placeholder={t("emp.check.optionalCode")}
                    value={entry.code} disabled={busy} maxLength={120} onChange={e => update({code: e.target.value})} />}
                </div>}
              </div>
              <button type="button" className="vr-btn ghost small" disabled={busy} aria-label={t("emp.check.remove", {file: entry.file.name})}
                onClick={() => {setFiles(files.filter((_, index) => index !== i)); setRes(null);}}>{t("pdf.clear")}</button>
            </li>;
          })}
        </ul>}
        <label htmlFor="csv" className="vr-hint" style={{ display: "block", marginBottom: 4 }}>{t("emp.check.paste")}</label>
        <textarea
          id="csv"
          className="vr-textarea"
          value={text}
          disabled={busy}
          maxLength={200000}
          onChange={(e) => { setText(e.target.value); setRes(null); }}
          placeholder={"code,holder_name\nURA-7K2M-9QXD,Arta K."}
          spellCheck={false}
        />
        {err && <p className="vr-err" role="alert">{err}</p>}
        <div className="vr-row" style={{ marginTop: 10 }}>
          <button className="vr-btn" onClick={run} disabled={busy || (!rows.length && !files.length)}>
            {busy ? <><span className="vr-spin" aria-hidden />{t("emp.check.running")}</> : <><Play size={16} aria-hidden /> {files.length ? t("emp.check.runFiles") : t("emp.check.run", { n: rows.length })}</>}
          </button>
        </div>
      </section>

      {res && s && (
        <section className="vr-card" aria-live="polite">
          <div className="vr-stats">
            <div className="vr-stat"><div className="n">{s.n}</div><div className="l">{t("emp.stat.rows")}</div></div>
            <div className="vr-stat green"><div className="n">{s.valid}</div><div className="l">{t("emp.stat.ok")}</div></div>
            <div className={`vr-stat ${s.problems ? "red" : ""}`}><div className="n">{s.problems}</div><div className="l">{t("emp.stat.problems")}</div></div>
          </div>
          <div className="vr-row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
            <div>
              <strong>{t("emp.check.summary", s)}</strong>
              <div className="vr-hint" style={{ margin: 0 }}>{t("emp.check.saved", { id: res.checkId })}</div>
            </div>
            <button className="vr-btn ghost small" onClick={() => download(`${res.checkId}.csv`, toCsv(res.rows))}><Download size={14} aria-hidden /> {t("emp.check.export")}</button>
          </div>
          <RowsTable rows={res.rows} />
        </section>
      )}
    </>
  );
}
