"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CircleCheck, Eye, EyeOff, FileBadge, GraduationCap, Lock, PartyPopper, Plus, User } from "lucide-react";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { useIssuerMe } from "../_ui/me-context";
import { PdfPreview } from "../_ui/PdfPreview";
import { api } from "@/lib/api/client";
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { CopyButton, PdfButton, QrImage, Spinner, useTitle } from "../_ui/components";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
import { Field, PageHeader, Stepper } from "../_ui/kit";

const STEPS = ["Plotëso", "Kontrollo", "Gati"];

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

  const [tried, setTried] = useState(false);
  const fieldErr = (k: keyof IssueCertBody): string | undefined => {
    if (!tried) return undefined;
    if (!f[k].trim()) return "E detyrueshme";
    if (k === "holderDob" && f.holderDob >= f.issuedOn) return "Duhet të jetë para datës së lëshimit";
    if (k === "issuedOn" && f.issuedOn > today()) return "Nuk mund të jetë në të ardhmen";
    return undefined;
  };
  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const bad = (Object.keys(f) as (keyof IssueCertBody)[]).some((k) => !f[k].trim())
      || f.holderDob >= f.issuedOn || f.issuedOn > today();
    if (bad) {
      setErr("Disa fusha duhen rregulluar. I kemi shënuar me të kuqe.");
      requestAnimationFrame(() => (document.querySelector('.u-field.bad input') as HTMLInputElement | null)?.focus());
      return;
    }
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

  if (done) {
    return (
      <>
        <Stepper steps={STEPS} at={3} />
        <div className="u-card">
          <div className="u-success">
            <div className="u-success-ico"><PartyPopper size={28} aria-hidden /></div>
            <h1 className="u-h1">Certifikata u lëshua</h1>
            <p className="u-sub" style={{ margin: 0 }}>{done.readBack ? "E regjistruar në Registry dhe e konfirmuar nga zinxhiri." : "E regjistruar në Registry, ende pa konfirmim nga zinxhiri."}</p>
          </div>
          {done.warning && <div className="u-alert warn" role="status" style={{ marginTop: 16 }}>{done.warning}</div>}
          {!done.readBack && <div className="u-alert err" role="alert" style={{ marginTop: 16 }}>Zinxhiri ende nuk e ka konfirmuar shkrimin. Mos ia jepni certifikatën mbajtësit derisa të konfirmohet.</div>}
          <div className="u-ticket" style={{ marginTop: 20 }}>
            <QrImage text={done.verifyUrl} size={168} />
            <div>
              <div className="u-muted">Kodi i verifikimit</div>
              <div className="u-code-big" style={{ margin: "2px 0 14px" }}>{done.code}<CopyButton text={done.code} /></div>
              <dl className="u-dl">
                <dt>Mbajtësi</dt><dd>{done.holderName}</dd>
                <dt>Programi</dt><dd>{done.programme}</dd>
                <dt>Lidhja</dt>
                <dd><a className="u-link u-mono" href={done.verifyUrl} target="_blank" rel="noreferrer">{done.verifyUrl}</a><CopyButton text={done.verifyUrl} label="Kopjo lidhjen" /></dd>
              </dl>
            </div>
          </div>
          <div className="u-alert info" style={{ marginTop: 18, marginBottom: 0 }}><b>Hapi tjetër:</b> shkarkoni PDF-në dhe jepjani mbajtësit. Kodi QR në PDF hap lidhjen e verifikimit.</div>
          <div className="u-actions">
            <PdfButton cert={done} className="u-btn" />
            <Link className="u-btn ghost" href={`/issuer/certs/${encodeURIComponent(done.code)}`}>Hap certifikatën</Link>
            <span className="u-spacer" />
            <button className="u-btn ghost" onClick={() => { setDone(null); setTried(false); setF({ ...empty(), programme: f.programme, issuedOn: f.issuedOn }); }}><Plus size={16} aria-hidden /> Një tjetër, i njëjti program</button>
          </div>
        </div>
      </>
    );
  }

  if (review) {
    return (
      <>
        <Stepper steps={STEPS} at={1} />
        <PageHeader title="Kontrolloni para regjistrimit" sub="Pas regjistrimit certifikata nuk fshihet. Një gabim korrigjohet vetëm me një version të ri që shihet publikisht." />
        <NotAccreditedBanner issuer={issuer} />
        {err && <div className="u-alert err" role="alert">{err}</div>}
        <div className="u-split">
          <div className="u-card" style={{ marginBottom: 0 }}>
            <div className="u-section-title"><span className="u-si"><Eye size={16} aria-hidden /></span><div><b>Pamja paraprake e PDF-së</b><small>Kodi dhe QR-ja këtu janë shembull; të vërtetat krijohen kur regjistroni.</small></div></div>
            <PdfPreview bytes={preview} label="Pamja paraprake e certifikatës" />
          </div>
          <aside>
            <div className="u-card">
              <div className="u-section-title"><span className="u-si"><FileBadge size={16} aria-hidden /></span><b>Të dhënat</b></div>
              <dl className="u-dl">
                <dt>Mbajtësi</dt><dd>{f.holderName}</dd>
                <dt>Lindur më</dt><dd>{f.holderDob}</dd>
                <dt>Programi</dt><dd>{f.programme}</dd>
                <dt>Nota</dt><dd>{f.grade}</dd>
                <dt>Lëshuar më</dt><dd>{f.issuedOn}</dd>
              </dl>
              <div className="u-actions" style={{ flexDirection: "column", alignItems: "stretch" }}>
                <button className="u-btn lg" onClick={confirm} disabled={busy} autoFocus>{busy ? <Spinner /> : <CircleCheck size={17} aria-hidden />}{busy ? "Duke regjistruar…" : "Po, lësho dhe regjistro"}</button>
                <button className="u-btn ghost" onClick={() => { setReview(false); setErr(""); }} disabled={busy}><ArrowLeft size={16} aria-hidden /> Ndrysho të dhënat</button>
              </div>
              {busy && <p className="u-muted" style={{ marginTop: 10, marginBottom: 0 }} role="status">Registry shkruan një version dhe ne e lexojmë përsëri nga zinxhiri. Zakonisht zgjat disa sekonda.</p>}
            </div>
          </aside>
        </div>
      </>
    );
  }

  return (
    <>
      <Stepper steps={STEPS} at={0} />
      <PageHeader title="Lësho certifikatë" sub="Plotësoni të dhënat. Në hapin tjetër shihni PDF-në para se të regjistrohet." />
      <NotAccreditedBanner issuer={issuer} />
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <div className="u-split">
        <form className="u-card" onSubmit={submit} noValidate style={{ marginBottom: 0 }}>
          <div className="u-section-title"><span className="u-si"><User size={16} aria-hidden /></span><div><b>Mbajtësi</b><small>Nuk del në regjistrimin publik; mbetet te PDF-ja dhe te institucioni.</small></div></div>
          <div className="u-grid2">
            <Field label="Emri i plotë" error={fieldErr("holderName")}>{(a) => <input className="u-input" {...a} value={f.holderName} onChange={set("holderName")} placeholder="p.sh. Arta K." autoComplete="off" />}</Field>
            <Field label="Data e lindjes" error={fieldErr("holderDob")}>{(a) => <input className="u-input" type="date" {...a} value={f.holderDob} onChange={set("holderDob")} max={f.issuedOn || today()} />}</Field>
          </div>
          <div className="u-section-title" style={{ marginTop: 24 }}><span className="u-si"><GraduationCap size={16} aria-hidden /></span><div><b>Certifikata</b><small>Programi dhe data dalin te verifikimi publik.</small></div></div>
          <div className="u-grid2">
            <Field label="Programi" error={fieldErr("programme")}>{(a) => <input className="u-input" {...a} value={f.programme} onChange={set("programme")} placeholder="p.sh. Nursing Assistant (Level 4)" />}</Field>
            <Field label="Nota" error={fieldErr("grade")}>{(a) => <input className="u-input" {...a} value={f.grade} onChange={set("grade")} placeholder="p.sh. 9" />}</Field>
            <Field label="Data e lëshimit" error={fieldErr("issuedOn")} hint="Sot ose më herët.">{(a) => <input className="u-input" type="date" {...a} max={today()} value={f.issuedOn} onChange={set("issuedOn")} />}</Field>
          </div>
          <div className="u-actions">
            <button className="u-btn lg">Vazhdo te kontrolli <ArrowRight size={17} aria-hidden /></button>
            <Link href="/issuer" className="u-btn ghost">Anulo</Link>
          </div>
        </form>
        <aside>
          <div className="u-note">
            <h3><Lock size={15} aria-hidden /> Çfarë del në regjistrimin publik</h3>
            <ul>
              <li><CircleCheck size={15} className="on" aria-hidden />Gjurma (SHA-256) e PDF-së</li>
              <li><CircleCheck size={15} className="on" aria-hidden />Zinxhiri ruan checksum-in e çdo versioni</li>
              <li><CircleCheck size={15} className="on" aria-hidden />Programi, data dhe institucioni</li>
              <li><CircleCheck size={15} className="on" aria-hidden />Një hash me kripë i mbajtësit</li>
              <li><EyeOff size={15} className="off" aria-hidden />Emri, data e lindjes dhe nota <b>nuk</b> dalin</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
