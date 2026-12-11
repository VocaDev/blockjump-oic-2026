"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { PdfButton, QrImage, Spinner } from "../_ui/components";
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
  const set = (k: keyof IssueCertBody) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const missing = (Object.keys(f) as (keyof IssueCertBody)[]).filter((k) => !f[k].trim());
    if (missing.length) { setErr("Plotësoni të gjitha fushat."); return; }
    if (f.holderDob >= f.issuedOn) { setErr("Data e lindjes duhet të jetë para datës së lëshimit."); return; }
    setBusy(true); setErr("");
    try { setDone(await api.issueCert(f)); }
    catch (e2) { setErr(errorText(e2)); }
    finally { setBusy(false); }
  }

  if (done) {
    return (
      <>
        <h1 className="u-h1">Certifikata u lëshua</h1>
        <p className="u-sub">E regjistruar në Regjistër dhe e konfirmuar nga zinxhiri{done.readBack ? "" : " (ende pa konfirmim)"}.</p>
        {done.warning && <div className="u-alert warn" role="status">{done.warning}</div>}
        {!done.readBack && <div className="u-alert err" role="alert">Zinxhiri ende nuk e ka konfirmuar shkrimin. Mos ia jepni certifikatën mbajtësit derisa të konfirmohet.</div>}
        <div className="u-card u-row" style={{ alignItems: "flex-start" }}>
          <QrImage text={done.verifyUrl} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="u-muted">Kodi i verifikimit</div>
            <div className="u-mono" style={{ fontSize: 22, fontWeight: 700, margin: "4px 0 12px" }}>{done.code}</div>
            <div className="u-muted">Mbajtësi</div><div style={{ marginBottom: 8 }}>{done.holderName}</div>
            <div className="u-muted">Programi</div><div style={{ marginBottom: 8 }}>{done.programme}</div>
            <div className="u-muted">Lidhja e verifikimit</div>
            <a className="u-link u-mono" href={done.verifyUrl} target="_blank" rel="noreferrer">{done.verifyUrl}</a>
            <div className="u-row" style={{ marginTop: 16 }}>
              <PdfButton cert={done} className="u-btn" />
              <Link className="u-btn ghost" href={`/issuer/certs/${encodeURIComponent(done.code)}`}>Hap certifikatën</Link>
              <button className="u-btn ghost" onClick={() => { setDone(null); setF(empty()); }}>Lësho një tjetër</button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="u-h1">Lësho certifikatë</h1>
      <p className="u-sub">Emri, data e lindjes dhe nota nuk shkojnë në zinxhir. Zinxhiri ruan vetëm gjurmën e PDF-së dhe një hash me kripë.</p>
      <NotAccreditedBanner issuer={issuer} />
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <form className="u-card" onSubmit={submit} noValidate>
        <div className="u-grid2">
          <label className="u-field"><span>Emri i mbajtësit</span>
            <input className="u-input" value={f.holderName} onChange={set("holderName")} placeholder="p.sh. Arta K." autoComplete="off" /></label>
          <label className="u-field"><span>Data e lindjes</span>
            <input className="u-input" type="date" value={f.holderDob} onChange={set("holderDob")} /></label>
          <label className="u-field"><span>Programi</span>
            <input className="u-input" value={f.programme} onChange={set("programme")} placeholder="p.sh. Nursing Assistant (Level 4)" /></label>
          <label className="u-field"><span>Nota</span>
            <input className="u-input" value={f.grade} onChange={set("grade")} placeholder="p.sh. 9" /></label>
          <label className="u-field"><span>Data e lëshimit</span>
            <input className="u-input" type="date" value={f.issuedOn} onChange={set("issuedOn")} /></label>
        </div>
        <div className="u-row" style={{ marginTop: 18 }}>
          <button className="u-btn" disabled={busy}>{busy && <Spinner />}{busy ? "Duke regjistruar…" : "Lësho dhe regjistro"}</button>
          <Link href="/issuer" className="u-btn ghost">Anulo</Link>
        </div>
      </form>
    </>
  );
}
