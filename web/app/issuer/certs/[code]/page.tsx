"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, FileBadge, PencilLine, SearchX, TriangleAlert } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, CopyButton, Dialog, PdfButton, QrImage, Skeleton, Spinner, useTitle } from "../../_ui/components";
import { errorText } from "../../_ui/hooks";
import { PageHeader } from "../../_ui/kit";
import { ProofPanel } from "../../_ui/ProofPanel";

type Mode = "revoke" | "correct" | null;

export default function CertDetail() {
  const { code } = useParams<{ code: string }>();
  const decoded = decodeURIComponent(code);
  const [cert, setCert] = useState<CertSummary | null | undefined>(undefined);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [mode, setMode] = useState<Mode>(null);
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
        <div className="u-empty-ico"><SearchX size={26} aria-hidden /></div>
        <b>Certifikata {decoded} nuk u gjet</b>Mund të jetë e një institucioni tjetër ose kodi është shkruar gabim.
        <div style={{ marginTop: 14 }}><Link className="u-btn ghost" href="/issuer">Kthehu te lista</Link></div>
      </div>
    );

  const revoked = cert.status === "revoked";
  return (
    <>
      <PageHeader
        back={{ href: "/issuer", label: "Certifikatat" }}
        eyebrow="Certifikata"
        title={<span className="u-mono" style={{ fontSize: "inherit", letterSpacing: 0 }}>{cert.code}</span>}
        actions={<PdfButton cert={cert} />}
      >
        <div className="u-row" style={{ gap: 8, marginTop: 8 }}><CertStatusBadge c={cert} /><span className="u-badge grey plain">v{cert.version}</span><CopyButton text={cert.code} label="Kopjo kodin" /></div>
      </PageHeader>
      {ok && <div className="u-alert ok" role="status">{ok}</div>}
      {cert.warning && <div className="u-alert warn">{cert.warning}</div>}
      {!cert.readBack && <div className="u-alert err">Versioni i fundit nuk është konfirmuar nga zinxhiri.</div>}

      <div className="u-split">
        <div>
          <div className="u-card">
            <div className="u-section-title"><span className="u-si"><FileBadge size={16} aria-hidden /></span><b>Të dhënat</b></div>
            <div className="u-ticket">
              <QrImage text={cert.verifyUrl} size={168} />
              <dl className="u-dl">
                <dt>Mbajtësi</dt><dd>{cert.holderName}</dd>
                <dt>Programi</dt><dd>{cert.programme}</dd>
                <dt>Lëshuar më</dt><dd className="u-mono">{cert.issuedOn}</dd>
                <dt>Versioni</dt><dd>v{cert.version}</dd>
                <dt>Verifikimi</dt>
                <dd><a className="u-link u-mono" href={cert.verifyUrl} target="_blank" rel="noreferrer">{cert.verifyUrl}</a><CopyButton text={cert.verifyUrl} label="Kopjo lidhjen" /></dd>
              </dl>
            </div>
          </div>
          {revoked ? (
            <div className="u-alert info">E revokuar. Versionet e mëparshme mbeten të lexueshme për verifikuesit.</div>
          ) : (
            <div className="u-card u-danger">
              <div className="u-section-title"><span className="u-si"><TriangleAlert size={16} aria-hidden /></span><div><b>Ndryshime publike</b><small>Secila shton një version të ri në Registry. Asnjëra nuk fshin historinë.</small></div></div>
              <div className="u-row" style={{ gap: 8 }}>
                <button className="u-btn amber" onClick={() => { setOk(""); setMode("correct"); }}><PencilLine size={16} aria-hidden /> Korrigjo notën</button>
                <button className="u-btn danger" onClick={() => { setOk(""); setMode("revoke"); }}><Ban size={16} aria-hidden /> Revoko</button>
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
