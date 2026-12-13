"use client";
// Drop many PDFs the school already sends out; each is registered through the normal original-PDF path.
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import { api } from "@/lib/api/client";
import { Spinner } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { Progress } from "../_ui/kit";
import { useLang } from "../_ui/lang";
import { downloadXlsx } from "@/lib/checks/xlsx-write";
import { TABLE_ACCEPT, tableProblem, tableText } from "./read-table";
import { MAPPING_ROWS, MAX_FILES, applyMapping, parseMapping, problems, registerAll, type Defaults, type FileState, type PdfRow } from "./existing";

const today = () => new Date().toLocaleDateString("sv-SE");

export function ExistingPdfs() {
  const { L } = useLang();
  const [rows, setRows] = useState<PdfRow[]>([]);
  const [d, setD] = useState<Defaults>({ programme: "", grade: "", issuedOn: today() });
  const [results, setResults] = useState<Record<number, FileState>>({});
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const next = useRef(1);

  const bad = (r: PdfRow) => problems(r, d, today());
  const ready = rows.filter((r) => bad(r).length === 0);
  const vals = Object.values(results);
  const processed = vals.filter((s) => s.state === "done" || s.state === "error").length;
  const started = vals.length > 0;
  const finished = started && !running;
  const nDone = vals.filter((s) => s.state === "done").length;
  const nFail = vals.filter((s) => s.state === "error").length;
  const total = vals.length;
  const secsLeft = running && processed > 0 ? Math.max(1, Math.round(((Date.now() - startedAt) / processed) * (total - processed) / 1000)) : null;
  const span = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`);

  function addFiles(list: FileList | File[]) {
    const pdfs = [...list].filter((f) => /\.pdf$/i.test(f.name) || f.type === "application/pdf");
    setNote(pdfs.length < [...list].length ? L("Vetëm skedarët PDF u shtuan.", "Only PDF files were added.") : "");
    setRows((cur) => {
      const have = new Set(cur.map((r) => `${r.file.name}:${r.file.size}`));
      const fresh = pdfs.filter((f) => !have.has(`${f.name}:${f.size}`)).map((file): PdfRow => ({ id: next.current++, file, holderName: "", holderDob: "" }));
      return [...cur, ...fresh].slice(0, MAX_FILES);
    });
  }
  async function takeMapping(f: File | undefined) {
    if (!f) return;
    let text: string;
    try { text = await tableText(f); } catch { return setNote(tableProblem()); }
    const { map, error } = parseMapping(text);
    if (error) return setNote(error);
    setRows((cur) => applyMapping(cur, map));
    setNote(L(`Lista u lexua: ${map.size} emra.`, `Mapping read: ${map.size} names.`));
  }
  const edit = (id: number, patch: Partial<PdfRow>) => setRows((cur) => cur.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function go() {
    const todo = ready.filter((r) => results[r.id]?.state !== "done");
    setRunning(true); setStartedAt(Date.now());
    const res = await registerAll(todo, d, (b, f) => api.issueCert(b, f), (id, s) => setResults((cur) => ({ ...cur, [id]: s })), errorText);
    setRunning(false);
    if (res.failed) toast.warning(L(`U regjistruan ${res.done}, dështuan ${res.failed}`, `${res.done} registered, ${res.failed} failed`));
    else toast.success(L(`U regjistruan ${res.done} PDF`, `${res.done} PDFs registered`));
  }

  return (
    <div className="u-card" style={{ marginBottom: 0 }}>
      <p className="u-muted" style={{ marginTop: 0 }}>
        {L("Mbani dizajnin tuaj: hidhni PDF-të që i keni lëshuar tashmë. Secili regjistrohet siç është, pa e ndryshuar. Punëdhënësi e hedh skedarin te faqja e kontrollit.", "Keep your own design: drop the PDFs you already issued. Each is registered exactly as it is, unchanged. The employer drops the file on the check page.")}
      </p>
      <label className={`u-drop ${running ? "off" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!running) addFiles(e.dataTransfer.files); }}>
        <span className="u-drop-ico" aria-hidden><UploadCloud size={22} /></span>
        <b>{L("Tërhiqni shumë PDF këtu ose klikoni", "Drop many PDFs here or click to choose")}</b>
        <span className="u-muted">{L(`Deri në ${MAX_FILES} skedarë, secili deri në 10 MB.`, `Up to ${MAX_FILES} files, 10 MB each.`)}</span>
        <input type="file" accept=".pdf,application/pdf" multiple className="u-sr" disabled={running} data-testid="existing-pdfs" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
      </label>
      {note && <p className="u-muted" role="status">{note}</p>}

      {rows.length > 0 && (
        <>
          <div className="u-grid2" style={{ margin: "16px 0", gap: 12 }}>
            <label className="u-field"><span>{L("Programi (për të gjithë)", "Programme (for all)")}</span>
              <input className="u-input" value={d.programme} disabled={running} onChange={(e) => setD({ ...d, programme: e.target.value })} /></label>
            <label className="u-field"><span>{L("Lëshuar më", "Issued on")}</span>
              <input className="u-input" type="date" max={today()} value={d.issuedOn} disabled={running} onChange={(e) => setD({ ...d, issuedOn: e.target.value })} /></label>
            <label className="u-field"><span>{L("Nota (opsionale)", "Grade (optional)")}</span>
              <input className="u-input" value={d.grade} disabled={running} maxLength={20} onChange={(e) => setD({ ...d, grade: e.target.value })} /></label>
            <div className="u-field"><span>{L("Skedar emrash (Excel, opsional)", "Names file (Excel, optional)")}</span>
              <input type="file" accept={TABLE_ACCEPT} disabled={running} onChange={(e) => { void takeMapping(e.target.files?.[0]); e.target.value = ""; }} />
              <a className="u-link" href="#example" onClick={(e) => { e.preventDefault(); downloadXlsx("diplomark-pdf-emrat.xlsx", MAPPING_ROWS); }}>{L("Shkarko shembullin (Excel)", "Download example (Excel)")}</a></div>
          </div>

          <div className="u-row" style={{ marginBottom: 10 }}>
            <span className="u-badge grey">{L(`${rows.length} skedarë`, `${rows.length} files`)}</span>
            <span className="u-badge green">{L(`${ready.length} gati`, `${ready.length} ready`)}</span>
            {finished && <span className="u-badge green">{L(`${nDone} u regjistruan`, `${nDone} registered`)}</span>}
            {finished && nFail > 0 && <span className="u-badge red">{L(`${nFail} dështuan`, `${nFail} failed`)}</span>}
            <span className="u-spacer" />
            {!running && !finished && <button className="u-btn ghost small" onClick={() => { setRows([]); setResults({}); }}>{L("Pastro", "Clear")}</button>}
            <button className="u-btn" onClick={() => void go()} disabled={running || ready.filter((r) => results[r.id]?.state !== "done").length === 0}>
              {running && <Spinner />}
              {running
                ? L(`${processed} nga ${total}${secsLeft ? `, edhe rreth ${span(secsLeft)}` : ""}…`, `${processed} of ${total}${secsLeft ? `, about ${span(secsLeft)} left` : ""}…`)
                : finished && nFail ? L("Provo përsëri ata që dështuan", "Retry the failed ones") : L(`Regjistro ${ready.length}`, `Register ${ready.length}`)}
            </button>
          </div>
          {started && <Progress value={processed} max={total} label={L("Përparimi", "Progress")} />}

          <table className="u-table stack">
            <thead><tr><th>{L("Skedari", "File")}</th><th>{L("Mbajtësi", "Holder")}</th><th>{L("Data e lindjes", "Date of birth")}</th><th>{L("Rezultati", "Result")}</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const s = results[r.id];
                const errs = bad(r);
                const locked = running || s?.state === "done";
                return (
                  <tr key={r.id}>
                    <td data-label={L("Skedari", "File")} className="u-mono" style={{ overflowWrap: "anywhere" }}>{r.file.name}</td>
                    <td data-label={L("Mbajtësi", "Holder")}><input className="u-input" aria-label={L("Emri i mbajtësit", "Holder name")} value={r.holderName} disabled={locked} onChange={(e) => edit(r.id, { holderName: e.target.value })} /></td>
                    <td data-label={L("Data e lindjes", "Date of birth")}><input className="u-input" type="date" aria-label={L("Data e lindjes", "Date of birth")} value={r.holderDob} disabled={locked} onChange={(e) => edit(r.id, { holderDob: e.target.value })} /></td>
                    <td data-label={L("Rezultati", "Result")} aria-live="polite">
                      {!s && (errs.length ? <span className="u-badge red">{errs[0]}</span> : <span className="u-badge grey">{L("Gati", "Ready")}</span>)}
                      {s?.state === "waiting" && <span className="u-badge grey">{L("Në pritje", "Waiting")}</span>}
                      {s?.state === "running" && <span className="u-badge amber">{L("Duke regjistruar…", "Registering…")}</span>}
                      {s?.state === "error" && <span className="u-badge red">{L("Dështoi", "Failed")}: {s.message}</span>}
                      {s?.state === "done" && s.cert && <Link className="u-link u-mono" href={`/issuer/certs/${encodeURIComponent(s.cert.code)}`}>{s.cert.code}</Link>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
