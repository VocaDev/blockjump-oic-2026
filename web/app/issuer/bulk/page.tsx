"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import { CircleCheck, CircleX, ClipboardPaste, Download, FileSpreadsheet, ListChecks, RotateCcw, Sparkles } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { Spinner, useTitle } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
import { DropZone, PageHeader, Progress, Stepper } from "../_ui/kit";
import { CSV_EXAMPLE, CSV_HEADER, parseCsv, type CsvRow } from "./csv";

const MAX_ROWS = 50;
type Result = { state: "waiting" | "running" | "done" | "error" | "skipped"; cert?: CertSummary; message?: string };

export default function BulkIssuePage() {
  const issuer = useOwnIssuer();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<CsvRow[] | null>(null);
  const [parseErr, setParseErr] = useState("");
  const [results, setResults] = useState<Record<number, Result>>({});
  const [running, setRunning] = useState(false);
  useTitle("Lëshim me CSV");

  function preview(src: string) {
    setResults({});
    const r = parseCsv(src);
    if (r.error) { setRows(null); setParseErr(r.error); return; }
    if (r.rows.length > MAX_ROWS) { setRows(null); setParseErr(`Maksimumi ${MAX_ROWS} rreshta për një herë (keni ${r.rows.length}).`); return; }
    setParseErr(""); setRows(r.rows);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const t = await file.text();
    setText(t); preview(t);
  }

  // The Registry takes one write at a time, so rows are issued one by one.
  async function issueAll() {
    if (!rows) return;
    setRunning(true);
    const next: Record<number, Result> = {};
    for (const r of rows) next[r.row] = { state: r.errors.length ? "skipped" : "waiting", message: r.errors.join(", ") || undefined };
    setResults({ ...next });
    for (const r of rows) {
      if (r.errors.length) continue;
      next[r.row] = { state: "running" }; setResults({ ...next });
      try { next[r.row] = { state: "done", cert: await api.issueCert(r.body) }; }
      catch (e) { next[r.row] = { state: "error", message: errorText(e) }; }
      setResults({ ...next });
    }
    setRunning(false);
    const ok = Object.values(next).filter((r) => r.state === "done").length;
    const bad = Object.values(next).filter((r) => r.state === "error").length;
    if (bad) toast.warning(`U lëshuan ${ok}, dështuan ${bad}`); else toast.success(`U lëshuan ${ok} certifikata`);
  }

  const valid = rows?.filter((r) => r.errors.length === 0).length ?? 0;
  const vals = Object.values(results);
  const finished = vals.length > 0 && !running;
  const nDone = vals.filter((r) => r.state === "done").length;
  const nFail = vals.filter((r) => r.state === "error").length;

  const processed = vals.filter((r) => r.state === "done" || r.state === "error").length;
  const at = finished ? 4 : running ? 2 : rows ? 1 : 0;

  return (
    <>
      <Stepper steps={["Ngarko", "Kontrollo", "Lësho", "Gati"]} at={at} />
      <PageHeader
        title="Lëshim me CSV"
        sub="Ngarkoni një listë, e shihni paraprakisht, pastaj çdo rresht lëshohet një nga një me rezultatin e vet."
        actions={<a className="u-btn ghost" href={`data:text/csv;charset=utf-8,${encodeURIComponent(CSV_EXAMPLE)}`} download="ura-shabllon.csv"><Download size={16} aria-hidden /> Shablloni</a>}
      />
      <NotAccreditedBanner issuer={issuer} />

      {!rows && (
        <div className="u-split">
          <div className="u-card" style={{ marginBottom: 0 }}>
            <DropZone accept=".csv,text/csv" disabled={running} onFile={onFile} title="Tërhiqni skedarin CSV këtu ose klikoni për ta zgjedhur" hint={`Deri në ${MAX_ROWS} rreshta. Kolonat: ${CSV_HEADER.join(", ")}`} />
            <div className="u-sep">ose ngjiteni</div>
            <label className="u-field"><span className="u-sr">Teksti CSV</span>
              <textarea className="u-textarea u-mono" value={text} onChange={(e) => setText(e.target.value)} disabled={running} rows={6} placeholder={CSV_EXAMPLE} aria-label="Teksti CSV" />
            </label>
            <div className="u-actions">
              <button className="u-btn" onClick={() => preview(text)} disabled={running || !text.trim()}><ListChecks size={16} aria-hidden /> Shiko paraprakisht</button>
              <button className="u-btn ghost" onClick={() => { setText(CSV_EXAMPLE); preview(CSV_EXAMPLE); }} disabled={running}><Sparkles size={15} aria-hidden /> Provo me shembullin</button>
            </div>
          </div>
          <aside>
            <div className="u-note">
              <h3><FileSpreadsheet size={15} aria-hidden /> Si funksionon</h3>
              <ul>
                <li><ClipboardPaste size={15} className="on" aria-hidden />Rreshtat me gabime shënohen dhe kapërcehen; të tjerët lëshohen.</li>
                <li><CircleCheck size={15} className="on" aria-hidden />Çdo rresht regjistrohet veç e veç dhe lexohet përsëri nga zinxhiri.</li>
                <li><CircleX size={15} className="on" aria-hidden />Nëse një rresht dështon, të tjerët vazhdojnë; arsyeja del te rreshti.</li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {parseErr && <div className="u-alert err" role="alert" style={{ marginTop: 16 }}>{parseErr}</div>}

      {rows && (
        <div className="u-card flush">
          <div className="u-toolbar" style={{ flexDirection: "column", alignItems: "stretch", gap: 12 }}>
            <div className="u-row">
              <div className="u-mini-stats" style={{ flex: 1 }}>
                <span className="u-badge grey">{rows.length} rreshta</span>
                <span className="u-badge green">{valid} gati</span>
                {rows.length - valid > 0 && <span className="u-badge red">{rows.length - valid} me gabime</span>}
                {finished && <span className="u-badge green">{nDone} u lëshuan</span>}
                {finished && nFail > 0 && <span className="u-badge red">{nFail} dështuan</span>}
              </div>
              {!running && <button className="u-btn ghost small" onClick={() => { setRows(null); setText(""); setResults({}); setParseErr(""); }}><RotateCcw size={14} aria-hidden /> Fillo nga e para</button>}
              {!finished && (
                <button className="u-btn" onClick={issueAll} disabled={running || valid === 0}>
                  {running && <Spinner />}{running ? `Duke lëshuar ${processed}/${valid}…` : `Lësho ${valid}`}
                </button>
              )}
            </div>
            {(running || finished) && <Progress value={processed} max={valid} label="Përparimi i lëshimit" />}
            {finished && (
              <div className={`u-alert ${nFail ? "warn" : "ok"}`} role="status" style={{ margin: 0 }}>
                U lëshuan {nDone} nga {valid}.{nFail ? ` ${nFail} dështuan: shihni arsyen te rreshti dhe provoni vetëm ata përsëri.` : ""}{" "}
                <Link className="u-link" href="/issuer">Shko te lista</Link>
              </div>
            )}
          </div>
          <table className="u-table stack">
            <thead><tr><th>#</th><th>Mbajtësi</th><th>Programi</th><th>Nota</th><th>Lëshuar</th><th>Rezultati</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const res = results[r.row];
                return (
                  <tr key={r.row}>
                    <td data-label="#" className="u-mono">{r.row}</td>
                    <td data-label="Mbajtësi"><span className="u-cell-main">{r.body.holderName || "—"}</span></td>
                    <td data-label="Programi">{r.body.programme || "—"}</td>
                    <td data-label="Nota">{r.body.grade || "—"}</td>
                    <td data-label="Lëshuar" className="u-mono">{r.body.issuedOn || "—"}</td>
                    <td data-label="Rezultati" aria-live="polite">
                      {!res && (r.errors.length ? <span className="u-badge red">{r.errors.join(", ")}</span> : <span className="u-badge grey">Gati</span>)}
                      {res?.state === "waiting" && <span className="u-badge grey">Në pritje</span>}
                      {res?.state === "running" && <span className="u-badge amber">Duke lëshuar…</span>}
                      {res?.state === "skipped" && <span className="u-badge red">Kapërcyer: {res.message}</span>}
                      {res?.state === "error" && <span className="u-badge red">Dështoi: {res.message}</span>}
                      {res?.state === "done" && res.cert && (
                        <Link className="u-link u-mono" href={`/issuer/certs/${encodeURIComponent(res.cert.code)}`}>{res.cert.code}</Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
