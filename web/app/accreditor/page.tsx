"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import type { IssuerStatus, IssuerSummary } from "@/lib/api/types";
import { Dialog, IssuerStatusBadge, ISSUER_STATUS_LABEL, Skeleton, Spinner, useTitle } from "../issuer/_ui/components";
import { errorText } from "../issuer/_ui/hooks";

export default function AccreditorPanel() {
  const [issuers, setIssuers] = useState<IssuerSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [edit, setEdit] = useState<IssuerSummary | null>(null);
  useTitle("Institucionet");

  useEffect(() => { api.listIssuers().then(setIssuers, (e) => setErr(errorText(e))); }, []);

  return (
    <>
      <h1 className="u-h1">Institucionet</h1>
      <p className="u-sub">Çdo ndryshim statusi regjistrohet si version i ri. Certifikatat e regjistruara më parë ruajnë statusin e asaj dite.</p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {ok && <div className="u-alert ok" role="status">{ok}</div>}
      <div className="u-card">
        {issuers === null && !err && <Skeleton rows={3} />}
        {issuers && issuers.length === 0 && <div className="u-empty"><b>Asnjë institucion ende</b>Institucionet shtohen nga seed-i.</div>}
        {issuers && issuers.length > 0 && (
          <table className="u-table stack">
            <thead><tr><th>Institucioni</th><th>ID</th><th>Statusi</th><th>Versioni</th><th></th></tr></thead>
            <tbody>
              {issuers.map((i) => (
                <tr key={i.issuerId}>
                  <td data-label="Institucioni"><strong>{i.name}</strong></td>
                  <td data-label="ID" className="u-mono">{i.issuerId}</td>
                  <td data-label="Statusi"><IssuerStatusBadge s={i.status} /></td>
                  <td data-label="Versioni">v{i.version}</td>
                  <td data-label=""><button className="u-btn ghost small" onClick={() => { setOk(""); setEdit(i); }}>Ndrysho statusin</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="u-card">
        <strong style={{ display: "block", marginBottom: 8 }}>Si ndikon statusi te verifikimi</strong>
        <div className="u-legend">
          <div><span className="u-badge green">I akredituar</span> certifikatat e reja dalin të gjelbra.</div>
          <div><span className="u-badge amber">I pezulluar</span> certifikatat e regjistruara <b>pas</b> pezullimit dalin të kuqe ("jo i akredituar në atë ditë"); të mëparshmet mbeten të gjelbra me shënimin "i pezulluar që nga …".</div>
          <div><span className="u-badge red">Akreditimi i tërhequr</span> njësoj si pezullimi, por përfundimisht.</div>
        </div>
      </div>
      <p className="u-muted">Në demo, akreditori jemi ne (një portofol i vetëm nënshkruan të gjitha shkrimet). E themi këtë në video dhe në raport.</p>
      {edit && (
        <StatusDialog
          issuer={edit}
          onClose={() => setEdit(null)}
          onDone={(u) => {
            setIssuers((all) => all?.map((x) => (x.issuerId === u.issuerId ? u : x)) ?? null);
            setEdit(null);
            setOk(`${u.name}: tani "${ISSUER_STATUS_LABEL[u.status]}" (v${u.version}).`);
            toast.success(`${u.name}: ${ISSUER_STATUS_LABEL[u.status]}`, { description: `Regjistruar si versioni v${u.version}` });
          }}
        />
      )}
    </>
  );
}

function StatusDialog({ issuer, onClose, onDone }: { issuer: IssuerSummary; onClose: () => void; onDone: (i: IssuerSummary) => void }) {
  const [status, setStatus] = useState<IssuerStatus>(issuer.status === "accredited" ? "suspended" : "accredited");
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const same = status === issuer.status;

  async function go() {
    if (same) { setErr("Zgjidhni një status tjetër."); return; }
    if (!effectiveFrom) { setErr("Zgjidhni datën."); return; }
    if (!ref.trim()) { setErr("Shkruani referencën e vendimit të akreditimit (p.sh. numrin e vendimit)."); return; }
    setBusy(true); setErr("");
    try { onDone(await api.setIssuerStatus(issuer.issuerId, { status, effectiveFrom, accreditationRef: ref.trim() })); }
    catch (e) { setErr(errorText(e)); setBusy(false); }
  }

  return (
    <Dialog title={`Statusi i ${issuer.name}`} onClose={busy ? () => {} : onClose}>
      <p className="u-muted" style={{ marginTop: 0 }}>Tani: {ISSUER_STATUS_LABEL[issuer.status]}. Certifikatat e reja pas këtij ndryshimi do të dalin të kuqe nëse statusi nuk është "i akredituar".</p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <div className="u-grid2" style={{ gridTemplateColumns: "1fr" }}>
        <label className="u-field"><span>Statusi i ri</span>
          <select className="u-select" value={status} onChange={(e) => setStatus(e.target.value as IssuerStatus)}>
            {(Object.keys(ISSUER_STATUS_LABEL) as IssuerStatus[]).map((s) => <option key={s} value={s}>{ISSUER_STATUS_LABEL[s]}</option>)}
          </select></label>
        <label className="u-field"><span>Në fuqi nga</span>
          <input className="u-input" type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} /></label>
        <label className="u-field"><span>Referenca e vendimit <small>(e detyrueshme, shkon në Regjistër)</small></span>
          <input className="u-input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="p.sh. DEMO-ACC-2026-SUSP-03" maxLength={60} /></label>
      </div>
      <div className="u-row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
        <button className="u-btn ghost" onClick={onClose} disabled={busy}>Anulo</button>
        <button className={`u-btn ${status === "accredited" ? "" : "danger"}`} onClick={go} disabled={busy || same || !ref.trim()}>{busy && <Spinner />}Ruaj</button>
      </div>
    </Dialog>
  );
}
