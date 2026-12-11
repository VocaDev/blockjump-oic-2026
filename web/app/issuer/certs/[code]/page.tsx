"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Ban, PencilLine } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, CopyButton, Dialog, PdfButton, QrImage, Skeleton, Spinner, useTitle } from "../../_ui/components";
import { errorText } from "../../_ui/hooks";

type Mode = "revoke" | "correct" | null;

export default function CertDetail() {
  const { code } = useParams<{ code: string }>();
  const decoded = decodeURIComponent(code);
  const [cert, setCert] = useState<CertSummary | null | undefined>(undefined);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [mode, setMode] = useState<Mode>(null);
  useTitle(decoded);

  useEffect(() => {
    api.listCerts().then((all) => setCert(all.find((c) => c.code === decoded) ?? null), (e) => setErr(errorText(e)));
  }, [decoded]);

  const close = useCallback(() => setMode(null), []);

  if (cert === undefined) return err ? <div className="u-alert err">{err}</div> : <div className="u-card"><Skeleton rows={6} /></div>;
  if (cert === null)
    return (
      <div className="u-card u-empty">
        <b>Certifikata {decoded} nuk u gjet</b>Mund të jetë e një institucioni tjetër ose kodi është shkruar gabim.
        <div style={{ marginTop: 14 }}><Link className="u-btn ghost" href="/issuer">Kthehu te lista</Link></div>
      </div>
    );

  const revoked = cert.status === "revoked";
  return (
    <>
      <Link className="u-link" href="/issuer"><ArrowLeft size={15} aria-hidden style={{ verticalAlign: "-2px" }} /> Certifikatat</Link>
      <div className="u-row" style={{ margin: "10px 0 16px" }}>
        <h1 className="u-h1 u-mono" style={{ margin: 0 }}>{cert.code}</h1><CopyButton text={cert.code} />
        <CertStatusBadge c={cert} />
      </div>
      {ok && <div className="u-alert ok" role="status">{ok}</div>}
      {cert.warning && <div className="u-alert warn">{cert.warning}</div>}
      {!cert.readBack && <div className="u-alert err">Versioni i fundit nuk është konfirmuar nga zinxhiri.</div>}

      <div className="u-card u-row" style={{ alignItems: "flex-start" }}>
        <QrImage text={cert.verifyUrl} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "max-content 1fr", gap: "6px 14px", fontSize: 14 }}>
            <dt className="u-muted">Mbajtësi</dt><dd style={{ margin: 0 }}>{cert.holderName}</dd>
            <dt className="u-muted">Programi</dt><dd style={{ margin: 0 }}>{cert.programme}</dd>
            <dt className="u-muted">Lëshuar më</dt><dd style={{ margin: 0 }}>{cert.issuedOn}</dd>
            <dt className="u-muted">Versioni</dt><dd style={{ margin: 0 }}>v{cert.version}</dd>
            <dt className="u-muted">TAR</dt><dd style={{ margin: 0 }} className="u-mono">{cert.tarId}</dd>
            <dt className="u-muted">Verifikimi</dt>
            <dd style={{ margin: 0 }}><a className="u-link u-mono" href={cert.verifyUrl} target="_blank" rel="noreferrer">{cert.verifyUrl}</a><CopyButton text={cert.verifyUrl} label="Kopjo lidhjen" /></dd>
          </dl>
          <div className="u-row" style={{ marginTop: 16 }}>
            <PdfButton cert={cert} />
            {!revoked && <button className="u-btn amber" onClick={() => { setOk(""); setMode("correct"); }}><PencilLine size={16} aria-hidden /> Korrigjo notën</button>}
            {!revoked && <button className="u-btn danger" onClick={() => { setOk(""); setMode("revoke"); }}><Ban size={16} aria-hidden /> Revoko</button>}
          </div>
          {revoked && <p className="u-muted" style={{ marginTop: 12 }}>E revokuar. Versionet e mëparshme mbeten të lexueshme për verifikuesit.</p>}
        </div>
      </div>

      {mode && (
        <ChangeDialog
          mode={mode}
          cert={cert}
          onClose={close}
          onDone={(c) => {
            setCert(c); setMode(null);
            toast.success(mode === "revoke" ? `${c.code} u revokua` : `${c.code} u korrigjua`, { description: `Versioni i ri: v${c.version}` });
            setOk(mode === "revoke" ? `U revokua (v${c.version}). Verifikimi tani tregon "revokuar" me arsyen.` : `U korrigjua (v${c.version}). Verifikimi tregon "ndryshuar", v1 mbetet e lexueshme.`);
          }}
        />
      )}
    </>
  );
}

function ChangeDialog({ mode, cert, onClose, onDone }: { mode: "revoke" | "correct"; cert: CertSummary; onClose: () => void; onDone: (c: CertSummary) => void }) {
  const [reason, setReason] = useState("");
  const [grade, setGrade] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const revoke = mode === "revoke";
  const valid = reason.trim().length >= 3 && (revoke || grade.trim().length > 0);

  async function go() {
    if (!valid) { setErr(revoke ? "Shkruani arsyen (të paktën 3 shkronja)." : "Shkruani notën e re dhe arsyen."); return; }
    setBusy(true); setErr("");
    try { onDone(await api.updateCert(cert.code, { action: mode, reason: reason.trim(), ...(revoke ? {} : { grade: grade.trim() }) })); }
    catch (e) { setErr(errorText(e)); setBusy(false); }
  }

  return (
    <Dialog title={revoke ? `Revoko ${cert.code}` : `Korrigjo ${cert.code}`} onClose={busy ? () => {} : onClose}>
      <p className="u-muted" style={{ marginTop: 0 }}>
        {revoke
          ? "Revokimi shton një version të ri në Regjistër. Nuk mund të zhbëhet, dhe arsyeja do të shihet nga kushdo që e verifikon."
          : "Korrigjimi shton një version të ri me PDF të re. Verifikuesit shohin \"ndryshuar\" dhe mund ta lexojnë versionin e vjetër."}
      </p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {!revoke && (
        <label className="u-field" style={{ marginBottom: 12 }}><span>Nota e re</span>
          <input className="u-input" value={grade} onChange={(e) => setGrade(e.target.value)} autoFocus /></label>
      )}
      <label className="u-field"><span>Arsyeja <small>(e detyrueshme, publike)</small></span>
        <textarea className="u-textarea" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={revoke ? "p.sh. lëshuar gabimisht" : "p.sh. nota u korrigjua pas ankesës"} autoFocus={revoke} /></label>
      <div className="u-row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
        <button className="u-btn ghost" onClick={onClose} disabled={busy}>Anulo</button>
        <button className={`u-btn ${revoke ? "danger" : "amber"}`} onClick={go} disabled={busy || !valid}>
          {busy && <Spinner />}{revoke ? "Revoko" : "Ruaj korrigjimin"}
        </button>
      </div>
    </Dialog>
  );
}
