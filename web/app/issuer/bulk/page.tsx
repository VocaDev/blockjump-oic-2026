"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import { Download, RotateCcw, Upload } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { Spinner, useTitle } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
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

  return (
    <>
      <h1 className="u-h1">Lëshim me CSV</h1>
      <p className="u-sub">Ngarkoni një listë; e shihni paraprakisht, pastaj çdo rresht lëshohet një nga një, me gabimet për secilin rresht.</p>
      <NotAccreditedBanner issuer={issuer} />

      <div className="u-card">
        <div className="u-row" style={{ marginBottom: 10 }}>
          <label className="u-btn ghost" style={{ cursor: "pointer" }}>
            <Upload size={16} aria-hidden /> Zgjidh skedarin CSV
            <input type="file" accept=".csv,text/csv" hidden onChange={(e) => onFile(e.target.files?.[0])} disabled={running} />
          </label>
          <button className="u-btn ghost small" onClick={() => { setText(CSV_EXAMPLE); preview(CSV_EXAMPLE); }} disabled={running}>Përdor shembullin</button>
          <a className="u-btn ghost small" href={`data:text/csv;charset=utf-8,${encodeURIComponent(CSV_EXAMPLE)}`} download="ura-shabllon.csv"><Download size={14} aria-hidden /> Shkarko shabllonin</a>
        </div>
        <label className="u-field"><span>ose ngjite këtu <small>kolonat: {CSV_HEADER.join(", ")}</small></span>
          <textarea className="u-textarea u-mono" value={text} onChange={(e) => setText(e.target.value)} disabled={running} rows={5} placeholder={CSV_EXAMPLE} />
        </label>
        <div className="u-row" style={{ marginTop: 12 }}>
          <button className="u-btn" onClick={() => preview(text)} disabled={running || !text.trim()}>Shiko paraprakisht</button>
          {rows && !running && <button className="u-btn ghost" onClick={() => { setRows(null); setText(""); setResults({}); setParseErr(""); }}><RotateCcw size={15} aria-hidden /> Fillo nga e para</button>}
        </div>
      </div>

      {parseErr && <div className="u-alert err" role="alert">{parseErr}</div>}

      {rows && (
        <div className="u-card">
          <div className="u-row" style={{ marginBottom: 12 }}>
            <strong style={{ flex: 1 }}>{rows.length} rreshta · {valid} gati{rows.length - valid ? ` · ${rows.length - valid} me gabime (do të kapërcehen)` : ""}</strong>
            {!finished && (
              <button className="u-btn" onClick={issueAll} disabled={running || valid === 0}>
                {running && <Spinner />}{running ? "Duke lëshuar…" : `Lësho ${valid}`}
              </button>
            )}
          </div>
          {finished && (
            <div className={`u-alert ${nFail ? "warn" : "ok"}`} role="status">
              U lëshuan {nDone} nga {valid}.{nFail ? ` ${nFail} dështuan: shihni arsyen te rreshti dhe provoni vetëm ata përsëri.` : ""}{" "}
              <Link className="u-link" href="/issuer">Shko te lista</Link>
            </div>
          )}
          <table className="u-table stack">
            <thead><tr><th>#</th><th>Mbajtësi</th><th>Programi</th><th>Nota</th><th>Lëshuar</th><th>Rezultati</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const res = results[r.row];
                return (
                  <tr key={r.row}>
                    <td data-label="#">{r.row}</td>
                    <td data-label="Mbajtësi">{r.body.holderName || "—"}</td>
                    <td data-label="Programi">{r.body.programme || "—"}</td>
                    <td data-label="Nota">{r.body.grade || "—"}</td>
                    <td data-label="Lëshuar">{r.body.issuedOn || "—"}</td>
                    <td data-label="Rezultati">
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
