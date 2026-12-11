"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, CircleCheck, Eye } from "lucide-react";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { useIssuerMe } from "../_ui/me-context";
import { PdfPreview } from "../_ui/PdfPreview";
import { api } from "@/lib/api/client";
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { CopyButton, PdfButton, QrImage, Spinner, useTitle } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";

const today = () => new Date().toISOString().slice(0, 10);
const empty = (): IssueCertBody => ({ holderName: "", holderDob: "", programme: "", grade: "", issuedOn: today() });

export default function IssuePage() {
  const issuer = useOwnIssuer();
  const [f, setF] = useState<IssueCertBody>(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<CertSummary | null>(null);
  const [review, setReview] = useState(false);
  const me = useIssuerMe();
  const [preview, setPreview] = useState<Uint8Array | null>(null);
  // Draft PDF preview on the check step (placeholder code; the real code comes from the Registry write).
  useEffect(() => {
    if (!review) return;
    let live = true;
    renderCertificatePdf({
      code: "URA-XXXX-XXXX", holderName: f.holderName, programme: f.programme, grade: f.grade, issuedOn: f.issuedOn,
      issuerName: me?.orgName ?? "", verifyUrl: `${window.location.origin}/v/URA-XXXX-XXXX`,
    }).then((b) => live && setPreview(b), () => live && setPreview(null));
    return () => { live = false; setPreview(null); };
  }, [review, f, me]);
  useTitle(done ? "Certifikata u lëshua" : "Lësho certifikatë");
  const set = (k: keyof IssueCertBody) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const missing = (Object.keys(f) as (keyof IssueCertBody)[]).filter((k) => !f[k].trim());
  function submit(e: FormEvent) {
    e.preventDefault();
    if (missing.length) { setErr("Plotësoni fushat e shënuara."); return; }
    if (f.holderDob >= f.issuedOn) { setErr("Data e lindjes duhet të jetë para datës së lëshimit."); return; }
    if (f.issuedOn > today()) { setErr("Data e lëshimit nuk mund të jetë në të ardhmen."); return; }
    setErr(""); setReview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function confirm() {
    setBusy(true); setErr("");
    try {
      const c = await api.issueCert({ ...f, holderName: f.holderName.trim().replace(/\s+/g, " ") });
      setDone(c); setReview(false);
      toast.success(`Certifikata ${c.code} u regjistrua`, { description: c.readBack ? "E konfirmuar nga zinxhiri." : "Ende pa konfirmim nga zinxhiri." });
    }
    catch (e2) { setErr(errorText(e2)); toast.error("Lëshimi dështoi", { description: errorText(e2) }); }
    finally { setBusy(false); }
  }
  const showMissing = err === "Plotësoni fushat e shënuara.";
  const inv = (k: keyof IssueCertBody) => (showMissing && !f[k].trim() ? { "aria-invalid": true, style: { borderColor: "#b42318" } } : {});

  if (done) {
    return (
      <>
        <div className="u-steps"><span>1. Plotëso</span><span>›</span><span>2. Kontrollo</span><span>›</span><b>3. Gati ✓</b></div>
        <h1 className="u-h1">Certifikata u lëshua</h1>
        <p className="u-sub">E regjistruar në Regjistër dhe e konfirmuar nga zinxhiri{done.readBack ? "" : " (ende pa konfirmim)"}.</p>
        {done.warning && <div className="u-alert warn" role="status">{done.warning}</div>}
        {!done.readBack && <div className="u-alert err" role="alert">Zinxhiri ende nuk e ka konfirmuar shkrimin. Mos ia jepni certifikatën mbajtësit derisa të konfirmohet.</div>}
        <div className="u-card u-row" style={{ alignItems: "flex-start" }}>
          <QrImage text={done.verifyUrl} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="u-muted">Kodi i verifikimit</div>
            <div className="u-mono" style={{ fontSize: 22, fontWeight: 700, margin: "4px 0 12px" }}>{done.code}<CopyButton text={done.code} /></div>
            <div className="u-muted">Mbajtësi</div><div style={{ marginBottom: 8 }}>{done.holderName}</div>
            <div className="u-muted">Programi</div><div style={{ marginBottom: 8 }}>{done.programme}</div>
            <div className="u-muted">Lidhja e verifikimit</div>
            <a className="u-link u-mono" href={done.verifyUrl} target="_blank" rel="noreferrer">{done.verifyUrl}</a><CopyButton text={done.verifyUrl} label="Kopjo lidhjen" />
            <p className="u-muted" style={{ marginTop: 12 }}>Hapi tjetër: shkarkoni PDF-në dhe jepjani mbajtësit. Kodi QR në PDF hap këtë lidhje.</p>
            <div className="u-row" style={{ marginTop: 16 }}>
              <PdfButton cert={done} className="u-btn" />
              <Link className="u-btn ghost" href={`/issuer/certs/${encodeURIComponent(done.code)}`}>Hap certifikatën</Link>
              <button className="u-btn ghost" onClick={() => { setDone(null); setF({ ...empty(), programme: f.programme, issuedOn: f.issuedOn }); }}>Lësho një tjetër (i njëjti program)</button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (review) {
    return (
      <>
        <div className="u-steps"><span>1. Plotëso</span><span>›</span><b>2. Kontrollo</b><span>›</span><span>3. Gati</span></div>
        <h1 className="u-h1">Kontrolloni para regjistrimit</h1>
        <p className="u-sub">Pas regjistrimit certifikata nuk fshihet. Një gabim mund të korrigjohet vetëm me një version të ri që shihet publikisht.</p>
        <NotAccreditedBanner issuer={issuer} />
        {err && <div className="u-alert err" role="alert">{err}</div>}
        <div className="u-card">
          <dl className="u-review">
            <dt>Mbajtësi</dt><dd>{f.holderName}</dd>
            <dt>Data e lindjes</dt><dd>{f.holderDob}</dd>
            <dt>Programi</dt><dd>{f.programme}</dd>
            <dt>Nota</dt><dd>{f.grade}</dd>
            <dt>Lëshuar më</dt><dd>{f.issuedOn}</dd>
          </dl>
          {review && (
            <details style={{ marginTop: 16 }} open>
              <summary style={{ cursor: "pointer", fontWeight: 600 }}><Eye size={15} aria-hidden style={{ verticalAlign: "-2px" }} /> Pamja paraprake e PDF-së</summary>
              <div style={{ marginTop: 10 }}><PdfPreview bytes={preview} label="Pamja paraprake e certifikatës" /></div>
              <p className="u-muted">Kodi dhe QR-ja këtu janë shembull; të vërtetat krijohen kur regjistroni. Logoja dhe ngjyra e institucionit shtohen në PDF-në përfundimtare.</p>
            </details>
          )}
          <div className="u-row" style={{ marginTop: 18 }}>
            <button className="u-btn" onClick={confirm} disabled={busy} autoFocus>{!busy && <CircleCheck size={16} aria-hidden />}{busy && <Spinner />}{busy ? "Duke regjistruar dhe konfirmuar…" : "Po, lësho dhe regjistro"}</button>
            <button className="u-btn ghost" onClick={() => { setReview(false); setErr(""); }} disabled={busy}><ArrowLeft size={16} aria-hidden /> Ndrysho</button>
          </div>
          {busy && <p className="u-muted" style={{ marginTop: 10 }}>Regjistri shkruan një version dhe ne e lexojmë përsëri nga zinxhiri. Zakonisht zgjat disa sekonda.</p>}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="u-steps"><b>1. Plotëso</b><span>›</span><span>2. Kontrollo</span><span>›</span><span>3. Gati</span></div>
      <h1 className="u-h1">Lësho certifikatë</h1>
      <p className="u-sub">Emri, data e lindjes dhe nota nuk shkojnë në zinxhir. Zinxhiri ruan vetëm gjurmën e PDF-së dhe një hash me kripë.</p>
      <NotAccreditedBanner issuer={issuer} />
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <form className="u-card" onSubmit={submit} noValidate>
        <div className="u-grid2">
          <label className="u-field"><span>Emri i mbajtësit</span>
            <input className="u-input" value={f.holderName} onChange={set("holderName")} {...inv("holderName")} placeholder="p.sh. Arta K." autoComplete="off" /></label>
          <label className="u-field"><span>Data e lindjes</span>
            <input className="u-input" type="date" value={f.holderDob} onChange={set("holderDob")} {...inv("holderDob")} /></label>
          <label className="u-field"><span>Programi</span>
            <input className="u-input" value={f.programme} onChange={set("programme")} {...inv("programme")} placeholder="p.sh. Nursing Assistant (Level 4)" /></label>
          <label className="u-field"><span>Nota</span>
            <input className="u-input" value={f.grade} onChange={set("grade")} {...inv("grade")} placeholder="p.sh. 9" /></label>
          <label className="u-field"><span>Data e lëshimit</span>
            <input className="u-input" type="date" max={today()} value={f.issuedOn} onChange={set("issuedOn")} {...inv("issuedOn")} /></label>
        </div>
        <div className="u-row" style={{ marginTop: 18 }}>
          <button className="u-btn">Vazhdo te kontrolli →</button>
          <Link href="/issuer" className="u-btn ghost">Anulo</Link>
        </div>
      </form>
    </>
  );
}
