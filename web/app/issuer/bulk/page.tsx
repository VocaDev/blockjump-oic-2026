"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import { CircleCheck, CircleX, ClipboardPaste, Download, FileSpreadsheet, ListChecks, RotateCcw } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { Spinner, useTitle } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
import { DropZone, PageHeader, Progress, Stepper } from "../_ui/kit";
import { useLang } from "../_ui/lang";
import { downloadXlsx } from "@/lib/checks/xlsx-write";
import { CSV_EXAMPLE, CSV_HEADER, EXAMPLE_ROWS, parseCsv, type CsvRow } from "./csv";
import { TABLE_ACCEPT, tableProblem, tableText } from "./read-table";
import { DesignPicker } from "../_ui/DesignPicker";
import { Roster } from "./Roster";
import { BatchDownloads } from "./BatchDownloads";
import { ExistingPdfs } from "./ExistingPdfs";

const MAX_ROWS = 50;
type Result = { state: "waiting" | "running" | "done" | "error" | "skipped"; cert?: CertSummary; message?: string };

export default function BulkIssuePage() {
  const issuer = useOwnIssuer();
  const { L } = useLang();
  const [text, setText] = useState("");
  const [rows, setRows] = useState<CsvRow[] | null>(null);
  const [parseErr, setParseErr] = useState("");
  const [results, setResults] = useState<Record<number, Result>>({});
  const [running, setRunning] = useState(false);
  const [templateId, setTemplateId] = useState("");
  const [editingDesign, setEditingDesign] = useState(false);
  const [mode, setMode] = useState<"roster" | "csv" | "pdfs">("roster");
  const [batch, setBatch] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  useTitle(L("Certifikatat e klasës", "Class certificates"));

  function preview(src: string) {
    setResults({});
    const r = parseCsv(src);
    if (r.error) { setRows(null); setParseErr(r.error); return; }
    if (r.rows.length > MAX_ROWS) { setRows(null); setParseErr(L(`Maksimumi ${MAX_ROWS} rreshta për një herë (keni ${r.rows.length}).`, `At most ${MAX_ROWS} rows at a time (you have ${r.rows.length}).`)); return; }
    setParseErr(""); setRows(r.rows);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    let t: string;
    try { t = await tableText(file); } catch { setRows(null); setParseErr(tableProblem()); return; }
    setText(t); preview(t);
  }

  // The Registry takes one write at a time, so rows are issued one by one.
  async function issueAll() {
    if (!rows) return;
    setRunning(true);
    setStartedAt(Date.now());
    const next: Record<number, Result> = {};
    for (const r of rows) next[r.row] = { state: r.errors.length ? "skipped" : "waiting", message: r.errors.join(", ") || undefined };
    setResults({ ...next });
    for (const r of rows) {
      if (r.errors.length) continue;
      next[r.row] = { state: "running" }; setResults({ ...next });
      try { next[r.row] = { state: "done", cert: await api.issueCert({ ...r.body, ...(templateId ? { templateId } : {}) }) }; }
      catch (e) { next[r.row] = { state: "error", message: errorText(e) }; }
      setResults({ ...next });
    }
    setRunning(false);
    const ok = Object.values(next).filter((r) => r.state === "done").length;
    const bad = Object.values(next).filter((r) => r.state === "error").length;
    if (bad) toast.warning(L(`U lëshuan ${ok}, dështuan ${bad}`, `${ok} issued, ${bad} failed`)); else toast.success(L(`U lëshuan ${ok} certifikata`, `${ok} certificates issued`));
  }

  const valid = rows?.filter((r) => r.errors.length === 0).length ?? 0;
  const vals = Object.values(results);
  const finished = vals.length > 0 && !running;
  const nDone = vals.filter((r) => r.state === "done").length;
  const nFail = vals.filter((r) => r.state === "error").length;

  const processed = vals.filter((r) => r.state === "done" || r.state === "error").length;
  const at = finished ? 4 : running ? 2 : rows ? 1 : 0;
  // Registry writes are one at a time (about 4 s each), so the time left is the average so far times what remains.
  const secsLeft = running && processed > 0 ? Math.max(1, Math.round(((Date.now() - startedAt) / processed) * (valid - processed) / 1000)) : null;
  const span = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`);

  return (
    <>
      <Stepper steps={[L("Përgatit", "Prepare"), L("Kontrollo", "Check"), L("Lësho", "Issue"), L("Gati", "Done")]} at={at} />
      <PageHeader
        title={L("Certifikatat e klasës", "Class certificates")}
        sub={L("Zgjidhni modelin e shkollës dhe listën e klasës. Çdo nxënës merr një PDF me kodin e vet të verifikimit.", "Choose the school’s design and enter a class roster. Each student receives a PDF with an individual verification code.")}
        actions={<button type="button" className="u-btn ghost" onClick={() => downloadXlsx("diplomark-shabllon.xlsx", EXAMPLE_ROWS)}><Download size={16} aria-hidden /> {L("Shkarko shembullin (Excel)", "Download example (Excel)")}</button>}
      />
      <NotAccreditedBanner issuer={issuer} />
      <fieldset hidden={mode === "pdfs"} disabled={!!rows} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <DesignPicker selected={templateId} onSelect={setTemplateId} onEditChange={setEditingDesign} />
      </fieldset>
      {!rows && !editingDesign && <div className="u-actions" style={{ marginBottom: 14 }}>
        <button className={mode === "roster" ? "u-btn" : "u-btn ghost"} aria-pressed={mode === "roster"} onClick={() => { setMode("roster"); setParseErr(""); }}>{L("Lista e klasës", "Class roster")}</button>
        <button className={mode === "csv" ? "u-btn" : "u-btn ghost"} aria-pressed={mode === "csv"} onClick={() => { setMode("csv"); setParseErr(""); }}>{L("Importo nga Excel", "Import from Excel")}</button>
        <button className={mode === "pdfs" ? "u-btn" : "u-btn ghost"} aria-pressed={mode === "pdfs"} onClick={() => { setMode("pdfs"); setParseErr(""); }}>{L("Regjistro PDF ekzistuese", "Register existing PDFs")}</button>
      </div>}
      <div hidden={!!rows || editingDesign || mode !== "roster"}>
        <Roster key={batch} onReview={review => { setRows(review); setParseErr(""); setResults({}); }} />
      </div>

      {!rows && !editingDesign && mode === "pdfs" && <ExistingPdfs />}

      {!rows && !editingDesign && mode === "csv" && (
        <div className="u-split">
          <div className="u-card" style={{ marginBottom: 0 }}>
            <DropZone accept={TABLE_ACCEPT} disabled={running} onFile={onFile} title={L("Tërhiqni skedarin Excel ose tabelën këtu, ose klikoni për ta zgjedhur", "Drop an Excel or spreadsheet file here, or click to choose one")} hint={L(`.xlsx ose .csv. Deri në ${MAX_ROWS} rreshta. Kolonat: ${CSV_HEADER.join(", ")}. Opsionale: expires_on.`, `.xlsx or .csv. Up to ${MAX_ROWS} rows. Columns: ${CSV_HEADER.join(", ")}. Optional: expires_on.`)} />
            <div className="u-sep">{L("ose ngjiteni", "or paste it")}</div>
            <label className="u-field"><span className="u-sr">{L("Ngjitni rreshtat", "Paste the rows")}</span>
              <textarea className="u-textarea u-mono" value={text} onChange={(e) => setText(e.target.value)} disabled={running} rows={6} placeholder={CSV_EXAMPLE} aria-label={L("Ngjitni rreshtat", "Paste the rows")} />
            </label>
            <div className="u-actions">
              <button className="u-btn" onClick={() => preview(text)} disabled={running || !text.trim()}><ListChecks size={16} aria-hidden /> {L("Shiko paraprakisht", "Preview")}</button>
              <button className="u-btn ghost" onClick={() => { setText(CSV_EXAMPLE); preview(CSV_EXAMPLE); }} disabled={running}>{L("Provo me shembullin", "Try the example")}</button>
            </div>
          </div>
          <aside>
            <div className="u-note">
              <h3><FileSpreadsheet size={15} aria-hidden /> {L("Si funksionon", "How it works")}</h3>
              <ul>
                <li><ClipboardPaste size={15} className="on" aria-hidden />{L("Rreshtat me gabime shënohen dhe kapërcehen; të tjerët lëshohen.", "Rows with errors are marked and skipped; the rest are issued.")}</li>
                <li><CircleCheck size={15} className="on" aria-hidden />{L("Çdo rresht regjistrohet veç e veç dhe lexohet përsëri nga zinxhiri.", "Each row is registered on its own and read back from the chain.")}</li>
                <li><CircleX size={15} className="on" aria-hidden />{L("Nëse një rresht dështon, të tjerët vazhdojnë; arsyeja del te rreshti.", "If a row fails, the others carry on; the reason shows on the row.")}</li>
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
                <span className="u-badge grey">{L(`${rows.length} rreshta`, `${rows.length} rows`)}</span>
                <span className="u-badge green">{L(`${valid} gati`, `${valid} ready`)}</span>
                {rows.length - valid > 0 && <span className="u-badge red">{L(`${rows.length - valid} me gabime`, `${rows.length - valid} with errors`)}</span>}
                {finished && <span className="u-badge green">{L(`${nDone} u lëshuan`, `${nDone} issued`)}</span>}
                {finished && nFail > 0 && <span className="u-badge red">{L(`${nFail} dështuan`, `${nFail} failed`)}</span>}
              </div>
              {!running && <button className="u-btn ghost small" onClick={() => {
                if (finished) { setBatch(n => n + 1); setText(""); }
                setRows(null); setResults({}); setParseErr("");
              }}><RotateCcw size={14} aria-hidden /> {finished ? L("Klasë tjetër", "Another class") : L("Ndrysho listën", "Edit list")}</button>}
              {!finished && (
                <button className="u-btn" onClick={issueAll} disabled={running || valid === 0}>
                  {running && <Spinner />}{running ? L(`Duke lëshuar ${processed} nga ${valid}${secsLeft ? `, edhe rreth ${span(secsLeft)}` : ""}…`, `Issuing ${processed} of ${valid}${secsLeft ? `, about ${span(secsLeft)} left` : ""}…`) : L(`Lësho ${valid}`, `Issue ${valid}`)}
                </button>
              )}
            </div>
            {(running || finished) && <Progress value={processed} max={valid} label={L("Përparimi i lëshimit", "Issuing progress")} />}
            {finished && nDone > 0 && <BatchDownloads certs={vals.flatMap(result => result.cert ? [result.cert] : [])} />}
            {finished && (
              <div className={`u-alert ${nFail ? "warn" : "ok"}`} role="status" style={{ margin: 0 }}>
                {L(`U lëshuan ${nDone} nga ${valid}.`, `${nDone} of ${valid} issued.`)}{nFail ? L(` ${nFail} dështuan: shihni arsyen te rreshti dhe provoni vetëm ata përsëri.`, ` ${nFail} failed: see the reason on each row and retry only those.`) : ""}{" "}
                <Link className="u-link" href="/issuer">{L("Shko te lista", "Go to the list")}</Link>
              </div>
            )}
          </div>
          <table className="u-table stack">
            <thead><tr><th>#</th><th>{L("Mbajtësi", "Holder")}</th><th>{L("Programi", "Programme")}</th><th>{L("Nota", "Grade")}</th><th>{L("Lëshuar", "Issued")}</th><th>{L("Vlen deri më", "Valid through")}</th><th>{L("Rezultati", "Result")}</th></tr></thead>
            <tbody>
              {rows.map((r, idx) => {
                const res = results[r.row];
                // The # column counts students from 1; the spreadsheet row (r.row, the header is row 1) only appears in messages about a row.
                const where = L(`rreshti ${r.row}`, `row ${r.row}`);
                return (
                  <tr key={r.row}>
                    <td data-label="#" className="u-mono">{idx + 1}</td>
                    <td data-label={L("Mbajtësi", "Holder")}><span className="u-cell-main">{r.body.holderName || "—"}</span></td>
                    <td data-label={L("Programi", "Programme")}>{r.body.programme || "—"}</td>
                    <td data-label={L("Nota", "Grade")}>{r.body.grade || "—"}</td>
                    <td data-label={L("Lëshuar", "Issued")} className="u-mono">{r.body.issuedOn || "—"}</td>
                    <td data-label={L("Vlen deri më", "Valid through")} className="u-mono">{r.body.expiresOn || "—"}</td>
                    <td data-label={L("Rezultati", "Result")} aria-live="polite">
                      {!res && (r.errors.length ? <span className="u-badge red">{where}: {r.errors.join(", ")}</span> : <span className="u-badge grey">{L("Gati", "Ready")}</span>)}
                      {res?.state === "waiting" && <span className="u-badge grey">{L("Në pritje", "Waiting")}</span>}
                      {res?.state === "running" && <span className="u-badge amber">{L("Duke lëshuar…", "Issuing…")}</span>}
                      {res?.state === "skipped" && <span className="u-badge red">{L("Kapërcyer", "Skipped")} ({where}): {res.message}</span>}
                      {res?.state === "error" && <span className="u-badge red">{L("Dështoi", "Failed")}: {res.message}</span>}
                      {res?.state === "done" && res.cert && (
                        <div><Link className="u-link u-mono" href={`/issuer/certs/${encodeURIComponent(res.cert.code)}`}>{res.cert.code}</Link>{" · "}
                          <a className="u-link" href={res.cert.pdfUrl} download={res.cert.code + ".pdf"}>PDF</a></div>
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
