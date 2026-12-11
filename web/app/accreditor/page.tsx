"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import type { IssuerStatus, IssuerSummary } from "@/lib/api/types";
import { Building2, CircleCheck, CirclePause, CircleX, Info, Settings2 } from "lucide-react";
import { PageHeader } from "../issuer/_ui/kit";
import { Dialog, IssuerStatusBadge, ISSUER_STATUS_LABEL, Skeleton, Spinner, useTitle } from "../issuer/_ui/components";
import { errorText } from "../issuer/_ui/hooks";

export default function AccreditorPanel() {
  const [issuers, setIssuers] = useState<IssuerSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [edit, setEdit] = useState<IssuerSummary | null>(null);
  useTitle("Institucionet");

  useEffect(() => { api.listIssuers().then(setIssuers, (e) => setErr(errorText(e))); }, []);

  const count = (st: IssuerStatus) => issuers?.filter((i) => i.status === st).length ?? 0;
  const STATS: { st: IssuerStatus; icon: typeof CircleCheck; tone: string }[] = [
    { st: "accredited", icon: CircleCheck, tone: "blue" },
    { st: "suspended", icon: CirclePause, tone: "amber" },
    { st: "withdrawn", icon: CircleX, tone: "red" },
  ];

  return (
    <>
      <PageHeader eyebrow="Akreditori" title="Institucionet" sub="Çdo ndryshim statusi regjistrohet si version i ri. Certifikatat e regjistruara më parë ruajnë statusin e asaj dite." />
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {ok && <div className="u-alert ok" role="status">{ok}</div>}

      <div className="u-stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
        {issuers === null && !err
          ? [0, 1, 2].map((i) => <div key={i} className="u-skel block" />)
          : STATS.map((x) => (
              <div key={x.st} className="u-stat" style={{ cursor: "default" }}>
                <span className={`u-stat-ico ${x.tone}`} aria-hidden><x.icon size={16} /></span>
                <b>{count(x.st)}</b><span>{ISSUER_STATUS_LABEL[x.st]}</span>
              </div>
            ))}
      </div>

      {issuers === null && !err && <div className="u-org-grid">{[0, 1].map((i) => <div key={i} className="u-skel block" style={{ height: 150 }} />)}</div>}
      {issuers && issuers.length === 0 && <div className="u-card u-empty"><div className="u-empty-ico"><Building2 size={26} aria-hidden /></div><b>Asnjë institucion ende</b>Institucionet shtohen nga seed-i.</div>}
      {issuers && issuers.length > 0 && (
        <div className="u-org-grid">
          {issuers.map((i) => (
            <article key={i.issuerId} className="u-org-card" aria-label={i.name}>
              <header>
                <span className="u-org-ava" aria-hidden>{i.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}</span>
                <div style={{ minWidth: 0 }}><h3>{i.name}</h3><span className="u-mono u-muted">{i.issuerId}</span></div>
              </header>
              <dl className="u-dl" style={{ fontSize: 13 }}>
                <dt>Statusi</dt><dd><IssuerStatusBadge s={i.status} /></dd>
                <dt>Versioni</dt><dd>v{i.version}</dd>
              </dl>
              <footer>
                <span className="u-muted">Version i ri në Registry</span>
                <button className="u-btn ghost small" onClick={() => { setOk(""); setEdit(i); }}><Settings2 size={14} aria-hidden /> Ndrysho statusin</button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <div className="u-note" style={{ marginTop: 20 }}>
        <h3><Info size={15} aria-hidden /> Si ndikon statusi te verifikimi</h3>
        <div className="u-legend">
          <div><span className="u-badge green">I akredituar</span> certifikatat e reja dalin të gjelbra.</div>
          <div><span className="u-badge amber">I pezulluar</span> certifikatat e regjistruara <b>pas</b> pezullimit dalin të kuqe ("jo i akredituar në atë ditë"); të mëparshmet mbeten të gjelbra me shënimin "i pezulluar që nga …".</div>
          <div><span className="u-badge red">Akreditimi i tërhequr</span> njësoj si pezullimi, por përfundimisht.</div>
        </div>
      </div>
      <p className="u-muted" style={{ marginTop: 14 }}>Në demo, akreditori jemi ne (një portofol i vetëm nënshkruan të gjitha shkrimet). E themi këtë në video dhe në raport.</p>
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

const STATUS_HINT: Record<IssuerStatus, string> = {
  accredited: "Certifikatat e reja dalin të gjelbra.",
  suspended: "Certifikatat e reja dalin të kuqe; të mëparshmet mbeten të vlefshme.",
  withdrawn: "Si pezullimi, por përfundimisht.",
};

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
        <fieldset className="u-field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: 13, color: "var(--u-ink-2)", marginBottom: 6 }}>Statusi i ri</legend>
          <div className="u-radio-cards">
            {(Object.keys(ISSUER_STATUS_LABEL) as IssuerStatus[]).map((s) => (
              <label key={s} className="u-radio-card">
                <input type="radio" name="status" value={s} checked={status === s} disabled={s === issuer.status} onChange={() => setStatus(s)} />
                <span><b>{ISSUER_STATUS_LABEL[s]}{s === issuer.status ? " (tani)" : ""}</b><small>{STATUS_HINT[s]}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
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
