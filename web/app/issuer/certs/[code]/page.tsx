"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, FileBadge, PencilLine, SearchX, TriangleAlert } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, CopyButton, Dialog, PdfButton, Skeleton, Spinner, useTitle } from "../../_ui/components";
import { errorText } from "../../_ui/hooks";
import { PageHeader } from "../../_ui/kit";
import { ProofPanel } from "../../_ui/ProofPanel";
import { useLang } from "../../_ui/lang";
import { Diploma } from "../../_ui/Diploma";
import { CheckedBy } from "../../_ui/CheckedBy";
import { useIssuerMe } from "../../_ui/me-context";

type Mode = "revoke" | "correct" | null;

export default function CertDetail() {
  const { code } = useParams<{ code: string }>();
  const decoded = decodeURIComponent(code);
  const [cert, setCert] = useState<CertSummary | null | undefined>(undefined);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [mode, setMode] = useState<Mode>(null);
  const { L } = useLang();
  const me = useIssuerMe();
  const [rev, setRev] = useState(0); // bumps the proof panel after a new version
  useTitle(decoded);

  useEffect(() => {
    api.listCerts().then((all) => setCert(all.find((c) => c.code === decoded) ?? null), (e) => setErr(errorText(e)));
  }, [decoded]);

  const close = useCallback(() => setMode(null), []);

  if (cert === undefined) return err ? <div className="u-alert err" role="alert">{err}</div> : <><div className="u-skel" style={{ width: 260, height: 28 }} /><div className="u-split" style={{ marginTop: 20 }}><div className="u-card"><Skeleton rows={7} /></div><div className="u-card"><Skeleton rows={7} /></div></div></>;
  if (cert === null)
    return (
      <div className="u-card u-empty">
        <SearchX size={28} aria-hidden className="u-empty-mark" />
        <b>{L(`Certifikata ${decoded} nuk u gjet`, `Certificate ${decoded} was not found`)}</b>{L("Mund të jetë e një institucioni tjetër ose kodi është shkruar gabim.", "It may belong to another institution, or the code is mistyped.")}
        <div style={{ marginTop: 14 }}><Link className="u-btn ghost" href="/issuer">{L("Kthehu te lista", "Back to the list")}</Link></div>
      </div>
    );

  const revoked = cert.status === "revoked";
  return (
    <>
      <PageHeader
        back={{ href: "/issuer", label: L("Certifikatat", "Certificates") }}
        
        title={<span className="u-mono" style={{ fontSize: "inherit", letterSpacing: 0 }}>{cert.code}</span>}
        actions={<PdfButton cert={cert} />}
      >
        <div className="u-row" style={{ gap: 8, marginTop: 8 }}><CertStatusBadge c={cert} /><span className="u-badge grey plain">v{cert.version}</span><CopyButton text={cert.code} label={L("Kopjo kodin", "Copy code")} /></div>
      </PageHeader>
      {ok && <div className="u-alert ok" role="status">{ok}</div>}
      {cert.warning && <div className="u-alert warn">{cert.warning}</div>}
      {!cert.readBack && <div className="u-alert err">{L("Versioni i fundit nuk është konfirmuar nga zinxhiri.", "The latest version has not been confirmed by the chain.")}</div>}

      <div className="u-split">
        <div>
          <Diploma
            issuerName={me?.orgName ?? ""}
            holderName={cert.holderName}
            programme={cert.programme}
            issuedOn={cert.issuedOn}
            code={cert.code}
            verifyUrl={cert.verifyUrl}
            version={cert.version}
            tone={!cert.readBack ? "pending" : revoked ? "bad" : cert.version > 1 ? "warn" : "ok"}
            statusLabel={!cert.readBack ? L("Pa konfirmim zinxhiri", "Not confirmed on chain") : revoked ? L("Revokuar", "Revoked") : cert.version > 1 ? L(`Korrigjuar (v${cert.version})`, `Corrected (v${cert.version})`) : L("Aktive", "Active")}
            stamp={revoked ? L("Revokuar", "Revoked") : undefined}
          />
          <div className="u-card" style={{ marginTop: 18 }}>
            <div className="u-section-title"><div><b>{L("Lidhja e verifikimit", "Verification link")}</b><small>{L("Kjo është lidhja që hap kodi QR. Ndajeni me mbajtësin ose punëdhënësin.", "This is the link the QR code opens. Share it with the holder or the employer.")}</small></div></div>
            <p style={{ margin: "0 0 8px" }}><CheckedBy count={cert.checkedCount ?? 0} lastAt={cert.lastCheckedAt} /></p>
            {cert.expiresOn && <p className="u-muted" style={{ margin: "0 0 8px" }}>{L("Vlen deri më", "Valid through")} <span className="u-mono">{cert.expiresOn}</span></p>}
            <div className="u-row" style={{ gap: 8 }}>
              <a className="u-link u-mono" href={cert.verifyUrl} target="_blank" rel="noreferrer">{cert.verifyUrl}</a>
              <CopyButton text={cert.verifyUrl} label={L("Kopjo lidhjen", "Copy link")} />
            </div>
          </div>
          {revoked ? (
            <div className="u-alert info">{L("E revokuar. Versionet e mëparshme mbeten të lexueshme për verifikuesit.", "Revoked. Earlier versions stay readable for verifiers.")}</div>
          ) : (
            <div className="u-card u-danger">
              <div className="u-section-title"><div><b>{L("Ndryshime publike", "Public changes")}</b><small>{L("Secila shton një version të ri në Registry. Asnjëra nuk fshin historinë.", "Each one adds a new version to the Registry. Neither deletes the history.")}</small></div></div>
              <div className="u-row" style={{ gap: 8 }}>
                <button className="u-btn amber" onClick={() => { setOk(""); setMode("correct"); }}><PencilLine size={16} aria-hidden /> {L("Korrigjo notën", "Correct the grade")}</button>
                <button className="u-btn danger" onClick={() => { setOk(""); setMode("revoke"); }}><Ban size={16} aria-hidden /> {L("Revoko", "Revoke")}</button>
              </div>
            </div>
          )}
        </div>
        <aside><ProofPanel key={rev} code={cert.code} /></aside>
      </div>

      {mode && (
        <ChangeDialog
          mode={mode}
          cert={cert}
          onClose={close}
          onDone={(c) => {
            setCert(c); setMode(null); setRev((n) => n + 1);
            toast.success(mode === "revoke" ? L(`${c.code} u revokua`, `${c.code} revoked`) : L(`${c.code} u korrigjua`, `${c.code} corrected`), { description: L(`Versioni i ri: v${c.version}`, `New version: v${c.version}`) });
            setOk(mode === "revoke" ? L(`U revokua (v${c.version}). Verifikimi tani tregon "revokuar" me arsyen.`, `Revoked (v${c.version}). Verification now shows "revoked" with the reason.`) : L(`U korrigjua (v${c.version}). Verifikimi tregon "ndryshuar", v1 mbetet e lexueshme.`, `Corrected (v${c.version}). Verification shows "changed"; v1 stays readable.`));
          }}
        />
      )}
    </>
  );
}

function ChangeDialog({ mode, cert, onClose, onDone }: { mode: "revoke" | "correct"; cert: CertSummary; onClose: () => void; onDone: (c: CertSummary) => void }) {
  const { L } = useLang();
  const [reason, setReason] = useState("");
  const [replacement, setReplacement] = useState<File>();
  const [grade, setGrade] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const revoke = mode === "revoke";
  const valid = reason.trim().length >= 3 && (revoke || (grade.trim().length > 0 && (cert.documentSource !== "issuer_upload" || !!replacement)));

  async function go() {
    if (!valid) { setErr(revoke ? L("Shkruani arsyen (të paktën 3 shkronja).", "Write the reason (at least 3 letters).") : L("Shkruani notën e re dhe arsyen.", "Write the new grade and the reason.")); return; }
    setBusy(true); setErr("");
    try { onDone(await api.updateCert(cert.code, { action: mode, reason: reason.trim(), ...(revoke ? {} : { grade: grade.trim() }) }, replacement)); }
    catch (e) { setErr(errorText(e)); setBusy(false); }
  }

  return (
    <Dialog icon={revoke ? <Ban size={22} /> : <PencilLine size={22} />} tone={revoke ? "err" : "warn"} title={revoke ? L(`Revoko ${cert.code}`, `Revoke ${cert.code}`) : L(`Korrigjo ${cert.code}`, `Correct ${cert.code}`)} onClose={busy ? () => {} : onClose}>
      <p className="u-muted" style={{ marginTop: 0 }}>
        {revoke
          ? L("Revokimi shton një version të ri në Regjistër. Nuk mund të zhbëhet, dhe arsyeja do të shihet nga kushdo që e verifikon.", "Revoking adds a new version to the Registry. It cannot be undone, and anyone who verifies will see the reason.")
          : L("Korrigjimi shton një version të ri me PDF të re. Verifikuesit shohin \"ndryshuar\" dhe mund ta lexojnë versionin e vjetër.", "Correcting adds a new version with a new PDF. Verifiers see \"changed\" and can read the old version.")}
      </p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {!revoke && cert.documentSource === "issuer_upload" && <label className="u-field">
        <span>{L("PDF-ja e korrigjuar", "Corrected original PDF")}</span>
        <input type="file" accept="application/pdf,.pdf" onChange={e => setReplacement(e.target.files?.[0])} />
      </label>}
      {!revoke && (
        <label className="u-field" style={{ marginBottom: 12 }}><span>{L("Nota e re", "New grade")}</span>
          <input className="u-input" value={grade} onChange={(e) => setGrade(e.target.value)} autoFocus /></label>
      )}
      <label className="u-field"><span>{L("Arsyeja", "Reason")} <small>{L("(e detyrueshme, publike)", "(required, public)")}</small></span>
        <textarea className="u-textarea" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={revoke ? L("p.sh. lëshuar gabimisht", "e.g. issued by mistake") : L("p.sh. nota u korrigjua pas ankesës", "e.g. grade corrected after an appeal")} autoFocus={revoke} /></label>
      <div className="u-row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
        <button className="u-btn ghost" onClick={onClose} disabled={busy}>{L("Anulo", "Cancel")}</button>
        <button className={`u-btn ${revoke ? "danger" : "amber"}`} onClick={go} disabled={busy || !valid}>
          {busy && <Spinner />}{revoke ? L("Revoko", "Revoke") : L("Ruaj korrigjimin", "Save correction")}
        </button>
      </div>
    </Dialog>
  );
}
