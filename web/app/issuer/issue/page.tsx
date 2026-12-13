"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, CircleCheck, EyeOff, Lock, Plus } from "lucide-react";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { useIssuerMe } from "../_ui/me-context";
import { DesignPicker } from "../_ui/DesignPicker";
import type { TemplateInfo } from "@/lib/templates/layout";
import { PdfPreview } from "../_ui/PdfPreview";
import { api, MOCK } from "@/lib/api/client";
import type { CertSummary, IssueCertBody } from "@/lib/api/types";
import { isDate, validExpiry } from "@/lib/certs/dates";
import { cannotIssue } from "@/lib/issuers/details";
import { CopyButton, PdfButton, Spinner, useTitle } from "../_ui/components";
import { Diploma } from "../_ui/Diploma";
import { errorText } from "../_ui/hooks";
import { NotAccreditedBanner } from "../_ui/NotAccreditedBanner";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
import { Field, PageHeader, Stepper } from "../_ui/kit";
import { useLang } from "../_ui/lang";

const today = () => new Date().toISOString().slice(0, 10);
const empty = (): IssueCertBody => ({ holderName: "", holderDob: "", programme: "", grade: "", issuedOn: today() });

export default function IssuePage() {
  const issuer = useOwnIssuer();
  // a school that is not verified (suspended, withdrawn, pending) cannot issue: say so before the form is filled in
  const blocked = cannotIssue(issuer);
  const { L } = useLang();
  const STEPS = [L("Plotëso", "Fill in"), L("Kontrollo", "Check"), L("Gati", "Done")];
  const [f, setF] = useState<IssueCertBody>(empty);
  const [design, setDesign] = useState<TemplateInfo>();
  const [editingDesign, setEditingDesign] = useState(false);
  const [original, setOriginal] = useState<File>();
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
    async function makePreview() {
      if (original) return new Uint8Array(await original.arrayBuffer());
      let template;
      if (design) {
        const response = await fetch("/api/templates/" + encodeURIComponent(design.id), { cache: "no-store" });
        if (!response.ok) throw new Error("The selected design is unavailable.");
        template = { background: new Uint8Array(await response.arrayBuffer()), layout: design.layout };
      }
      return renderCertificatePdf({
        code: "DPM-XXXX-XXXX", holderName: f.holderName, programme: f.programme, grade: f.grade, issuedOn: f.issuedOn,
        expiresOn: f.expiresOn, issuerName: me?.orgName ?? "", verifyUrl: window.location.origin + "/v/DPM-XXXX-XXXX",
      }, template);
    }
    makePreview().then(bytes => { if (live) setPreview(bytes); }).catch(error => {
      if (live) { setPreview(null); setErr(errorText(error)); }
    });
    return () => { live = false; setPreview(null); };
  }, [review, f, me, original, design]);
  useTitle(done ? L("Certifikata u lëshua", "Certificate issued") : L("Lësho certifikatë", "Issue certificate"));
  const set = (k: keyof IssueCertBody) => (e: { target: { value: string } }) => setF({ ...f, [k]: k === "expiresOn" && !e.target.value ? undefined : e.target.value });

  const [tried, setTried] = useState(false);
  const fields = ["holderName", "holderDob", "programme", "grade", "issuedOn", "expiresOn"] as const;
  type FieldName = (typeof fields)[number];
  const validationError = (k: FieldName): string | undefined => {
    if (k === "expiresOn") return validExpiry(f.expiresOn, f.issuedOn) ? undefined : L("Zgjidhni datën e lëshimit ose një datë të mëvonshme.", "Choose the issue date or a later date.");
    if (k === "grade" && original) return undefined;
    if (!f[k].trim()) return L("E detyrueshme", "Required");
    if ((k === "holderDob" || k === "issuedOn") && !isDate(f[k])) return L("Vendosni një datë të vlefshme.", "Enter a valid date.");
    if (k === "holderDob" && f.holderDob >= f.issuedOn) return L("Duhet të jetë para datës së lëshimit", "Must be before the issue date");
    if (k === "issuedOn" && f.issuedOn > today()) return L("Nuk mund të jetë në të ardhmen", "Cannot be in the future");
    return undefined;
  };
  const fieldErr = (k: FieldName) => tried ? validationError(k) : undefined;
  function submit(e: FormEvent) {
    e.preventDefault();
    if (blocked) return;
    setTried(true);
    const bad = fields.some((k) => validationError(k));
    if (bad) {
      setErr(L("Disa fusha duhen rregulluar. I kemi shënuar me të kuqe.", "Some fields need fixing. They are marked in red."));
      requestAnimationFrame(() => (document.querySelector('.u-field.bad input') as HTMLInputElement | null)?.focus());
      return;
    }
    setErr(""); setReview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function confirm() {
    setBusy(true); setErr("");
    try {
      const c = await api.issueCert({ ...f, templateId: original ? undefined : design?.id, grade: f.grade.trim() || "N/A", holderName: f.holderName.trim().replace(/\s+/g, " ") }, original);
      setDone(c); setReview(false);
      toast.success(L(`Certifikata ${c.code} u regjistrua`, `Certificate ${c.code} registered`), { description: c.readBack ? L("E konfirmuar nga zinxhiri.", "Confirmed by the chain.") : L("Ende pa konfirmim nga zinxhiri.", "Not yet confirmed by the chain.") });
    }
    catch (e2) { setErr(errorText(e2)); toast.error(L("Lëshimi dështoi", "Issuing failed"), { description: errorText(e2) }); }
    finally { setBusy(false); }
  }

  if (done) {
    return (
      <>
        <Stepper steps={STEPS} at={3} />
        <div className="u-card">
          <div className="u-success">
            <div className="u-success-ico"><Check size={22} aria-hidden /></div>
            <h1 className="u-h1">{L("Certifikata u lëshua", "Certificate issued")}</h1>
            <p className="u-sub" style={{ margin: 0 }}>{done.readBack ? L("E regjistruar në Registry dhe e konfirmuar nga zinxhiri.", "Registered on the Registry and confirmed by the chain.") : L("E regjistruar në Registry, ende pa konfirmim nga zinxhiri.", "Registered on the Registry, not yet confirmed by the chain.")}</p>
          </div>
          {done.warning && <div className="u-alert warn" role="status" style={{ marginTop: 16 }}>{done.warning}</div>}
          {!done.readBack && <div className="u-alert err" role="alert" style={{ marginTop: 16 }}>{L("Zinxhiri ende nuk e ka konfirmuar shkrimin. Mos ia jepni certifikatën mbajtësit derisa të konfirmohet.", "The chain has not confirmed the write yet. Do not hand the certificate over until it is confirmed.")}</div>}
          <div style={{ maxWidth: 620, margin: "24px auto 0" }}>
            <Diploma
              issuerName={me?.orgName ?? ""}
              holderName={done.holderName}
              programme={done.programme}
              issuedOn={done.issuedOn}
              code={done.code}
              verifyUrl={done.verifyUrl}
              version={done.version}
              tone={done.readBack ? "ok" : "pending"}
              statusLabel={done.readBack ? L("Aktive", "Active") : L("Pa konfirmim zinxhiri", "Not confirmed on chain")}
            />
          </div>
          {done.expiresOn && <p className="u-muted" style={{ textAlign: "center", margin: "12px 0 0" }}>{L("Vlen deri më", "Valid through")} <span className="u-mono">{done.expiresOn}</span></p>}
          <div className="u-row" style={{ justifyContent: "center", gap: 8, marginTop: 16 }}>
            <span className="u-serial">{done.code}</span><CopyButton text={done.code} />
            <CopyButton text={done.verifyUrl} label={L("Kopjo lidhjen", "Copy link")} />
          </div>
          <div className="u-alert info" style={{ marginTop: 18, marginBottom: 0 }}><b>{L("Hapi tjetër:", "Next step:")}</b> {original ? L("Jepini mbajtësit PDF-në origjinale dhe lidhjen ose kodin QR veçmas.", "Give the holder the original PDF and its separate verification link or QR code.") : L("shkarkoni PDF-në dhe jepjani mbajtësit. Kodi QR në PDF hap lidhjen e verifikimit.", "download the PDF and give it to the holder. The QR code on the PDF opens the verification link.")}</div>
          <div className="u-actions">
            <PdfButton cert={done} className="u-btn" />
            <Link className="u-btn ghost" href={`/issuer/certs/${encodeURIComponent(done.code)}`}>{L("Hap certifikatën", "Open certificate")}</Link>
            <span className="u-spacer" />
            <button className="u-btn ghost" onClick={() => { setOriginal(undefined); setDone(null); setTried(false); setF({ ...empty(), programme: f.programme, issuedOn: f.issuedOn }); }}><Plus size={16} aria-hidden /> {L("Një tjetër, i njëjti program", "Another, same programme")}</button>
          </div>
        </div>
      </>
    );
  }

  if (review) {
    return (
      <>
        <Stepper steps={STEPS} at={1} />
        <PageHeader title={L("Kontrolloni para regjistrimit", "Check before registering")} sub={L("Pas regjistrimit certifikata nuk fshihet. Një gabim korrigjohet vetëm me një version të ri që shihet publikisht.", "Once registered, a certificate cannot be deleted. A mistake can only be fixed with a new, publicly visible version.")} />
        <NotAccreditedBanner issuer={issuer} />
        {err && <div className="u-alert err" role="alert">{err}</div>}
        <div className="u-split">
          <div className="u-card" style={{ marginBottom: 0 }}>
            <div className="u-section-title"><div><b>{L("Pamja paraprake e PDF-së", "PDF preview")}</b><small>{original ? L("Kontrolloni dokumentin e institucionit tuaj para regjistrimit.", "Confirm this is the document your institution issued. Its original bytes will be registered.") : L("Kodi dhe QR-ja këtu janë shembull; të vërtetat krijohen kur regjistroni.", "The code and QR here are placeholders; the real ones are created when you register.")}</small></div></div>
            <PdfPreview bytes={preview} label={L("Pamja paraprake e certifikatës", "Certificate preview")} />
          </div>
          <aside>
            <div className="u-card">
              <div className="u-section-title"><b>{L("Të dhënat", "Details")}</b></div>
              <dl className="u-dl">
                <dt>{L("Mbajtësi", "Holder")}</dt><dd>{f.holderName}</dd>
                <dt>{L("Lindur më", "Born")}</dt><dd>{f.holderDob}</dd>
                <dt>{L("Programi", "Programme")}</dt><dd>{f.programme}</dd>
                <dt>{L("Nota", "Grade")}</dt><dd>{f.grade}</dd>
                <dt>{L("Lëshuar më", "Issued on")}</dt><dd>{f.issuedOn}</dd>
                {f.expiresOn && <><dt>{L("Vlen deri më", "Valid through")}</dt><dd>{f.expiresOn}</dd></>}
              </dl>
              <div className="u-actions" style={{ flexDirection: "column", alignItems: "stretch" }}>
                <button className="u-btn primary lg" onClick={confirm} disabled={busy || !preview || blocked} autoFocus>{busy ? <Spinner /> : <CircleCheck size={17} aria-hidden />}{busy ? L("Duke regjistruar…", "Registering…") : L("Po, lësho dhe regjistro", "Yes, issue and register")}</button>
                <button className="u-btn ghost" onClick={() => { setReview(false); setErr(""); }} disabled={busy}><ArrowLeft size={16} aria-hidden /> {L("Ndrysho të dhënat", "Edit details")}</button>
              </div>
              {busy && <p className="u-muted" style={{ marginTop: 10, marginBottom: 0 }} role="status">{L("Po nënshkruhet, po shkruhet në Registry dhe po konfirmohet në zinxhir. Kjo mund të zgjasë deri në 15 sekonda; mos e mbyllni faqen.", "Signing, writing to the Registry, then confirming on the chain. This can take up to about 15 seconds; keep this page open.")}</p>}
            </div>
          </aside>
        </div>
      </>
    );
  }

  return (
    <>
      <Stepper steps={STEPS} at={0} />
      <PageHeader title={L("Lësho certifikatë", "Issue certificate")} sub={L("Plotësoni të dhënat. Në hapin tjetër shihni PDF-në para se të regjistrohet.", "Fill in the details. The next step shows the PDF before anything is registered.")} />
      <NotAccreditedBanner issuer={issuer} />
      {!original && <DesignPicker selected={design?.id ?? ""} onSelect={(_, item) => setDesign(item)} onEditChange={setEditingDesign} />}
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <div className="u-split" style={editingDesign ? {display:"none"} : undefined}>
        <form className="u-card" onSubmit={submit} noValidate style={{ marginBottom: 0 }}>
          {!MOCK && <label className="u-field" style={{ marginBottom: 20 }}>
            <span>{L("Regjistro një PDF ekzistuese (opsionale)", "Register an existing PDF (optional)")}</span>
            <small>{L("Përdorni vetëm një dokument të lëshuar nga institucioni juaj. Lidhja e verifikimit jepet veçmas.", "Choose a document issued by your institution. Its verification link is supplied separately. Leave this empty to generate a certificate.")}</small>
            <input type="file" accept="application/pdf,.pdf" onChange={e => {
              const file = e.target.files?.[0];
              if (file && file.size > 10 * 1024 * 1024) {
                e.target.value = ""; setOriginal(undefined); setErr(L("Maksimumi 10 MB.", "Choose a PDF up to 10 MB.")); return;
              }
              setOriginal(file); if (file) setDesign(undefined); setErr("");
            }} />
            {original && <button className="u-btn ghost small" type="button" onClick={e => {
              const input = e.currentTarget.parentElement?.querySelector("input");
              if (input) input.value = "";
              setOriginal(undefined);
            }}>{L("Përdor një model", "Use a design")}</button>}
          </label>}
          <div className="u-section-title"><div><b>{L("Mbajtësi", "Holder")}</b><small>{L("Nuk del në regjistrimin publik; mbetet te PDF-ja dhe te institucioni.", "Not in the public record; it stays on the PDF and with the institution.")}</small></div></div>
          <div className="u-grid2">
            <Field label={L("Emri i plotë", "Full name")} error={fieldErr("holderName")}>{(a) => <input className="u-input" {...a} value={f.holderName} onChange={set("holderName")} placeholder={L("p.sh. Arta K.", "e.g. Arta K.")} autoComplete="off" />}</Field>
            <Field label={L("Data e lindjes", "Date of birth")} error={fieldErr("holderDob")}>{(a) => <input className="u-input" type="date" {...a} value={f.holderDob} onChange={set("holderDob")} max={f.issuedOn || today()} />}</Field>
          </div>
          <div className="u-section-title" style={{ marginTop: 24 }}><div><b>{L("Certifikata", "Certificate")}</b><small>{L("Programi dhe data dalin te verifikimi publik.", "The programme and date appear on the public check.")}</small></div></div>
          <div className="u-grid2">
            <Field label={L("Programi", "Programme")} error={fieldErr("programme")}>{(a) => <input className="u-input" {...a} value={f.programme} onChange={set("programme")} placeholder={L("p.sh. Nursing Assistant (Level 4)", "e.g. Nursing Assistant (Level 4)")} />}</Field>
            <Field label={L("Nota", "Grade")} optional={!!original} error={fieldErr("grade")}>{(a) => <input className="u-input" {...a} value={f.grade} onChange={set("grade")} placeholder={L("p.sh. 9", "e.g. 9")} />}</Field>
            <Field label={L("Data e lëshimit", "Issue date")} error={fieldErr("issuedOn")} hint={L("Sot ose më herët.", "Today or earlier.")}>{(a) => <input className="u-input" type="date" {...a} max={today()} value={f.issuedOn} onChange={set("issuedOn")} />}</Field>
            <Field label={L("Vlen deri më", "Valid through")} optional error={fieldErr("expiresOn")} hint={L("Dita e fundit e vlefshmërisë (UTC).", "Last day of validity (UTC).")}>{(a) => <input className="u-input" type="date" {...a} min={f.issuedOn} value={f.expiresOn ?? ""} onChange={set("expiresOn")} />}</Field>
          </div>
          <div className="u-actions">
            <button className="u-btn primary lg" disabled={blocked} aria-disabled={blocked}>{L("Vazhdo te kontrolli", "Continue to check")}</button>
            <Link href="/issuer" className="u-btn ghost">{L("Anulo", "Cancel")}</Link>
          </div>
        </form>
        <aside>
          <div className="u-note">
            <h3><Lock size={15} aria-hidden /> {L("Çfarë del në regjistrimin publik", "What goes in the public record")}</h3>
            <ul>
              <li><CircleCheck size={15} className="on" aria-hidden />{L("Gjurma e PDF-së (një kod unik i skedarit)", "A fingerprint of the PDF (a unique code for the file)")}</li>
              <li><CircleCheck size={15} className="on" aria-hidden />{L("Regjistri ruan një gjurmë të çdo versioni", "The register keeps a fingerprint of every version")}</li>
              <li><CircleCheck size={15} className="on" aria-hidden />{L("Programi, data dhe institucioni", "Programme, date and institution")}</li>
              <li><CircleCheck size={15} className="on" aria-hidden />{L("Një kod i mbrojtur i mbajtësit, jo emri", "A protected code for the holder, not the name")}</li>
              <li><EyeOff size={15} className="off" aria-hidden />{L("Emri, data e lindjes dhe nota nuk dalin", "Name, date of birth and grade are not included")}</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
