"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
import type { IssuerStatus, IssuerSummary } from "@/lib/api/types";
import { Building2, CircleCheck, CirclePause, CircleX, Info, Settings2 } from "lucide-react";
import { PageHeader } from "../issuer/_ui/kit";
import { Dialog, IssuerStatusBadge, Skeleton, Spinner, useStatusLabel, useTitle } from "../issuer/_ui/components";
import { useLang } from "../issuer/_ui/lang";
import { errorText } from "../issuer/_ui/hooks";
import { useIssuerMe } from "../issuer/_ui/me-context";
import { Kpi } from "../issuer/_ui/viz";
import { greeting } from "../issuer/_ui/greet";

export default function AccreditorPanel() {
  const [issuers, setIssuers] = useState<IssuerSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [edit, setEdit] = useState<IssuerSummary | null>(null);
  const { L, lang } = useLang();
  const SL = useStatusLabel();
  const me = useIssuerMe();
  useTitle(L("Institucionet", "Institutions"));

  useEffect(() => { api.listIssuers().then(setIssuers, (e) => setErr(errorText(e))); }, []);

  const count = (st: IssuerStatus) => issuers?.filter((i) => i.status === st).length ?? 0;
  const STATS: { st: IssuerStatus; icon: typeof CircleCheck; tone: string }[] = [
    { st: "accredited", icon: CircleCheck, tone: "blue" },
    { st: "suspended", icon: CirclePause, tone: "amber" },
    { st: "withdrawn", icon: CircleX, tone: "red" },
  ];

  return (
    <>
      <section className="u-welcome u-enter" aria-labelledby="acc-title">
        <div>
          <p className="u-eyebrow">{L("Akreditori", "Accreditor")} · {me?.orgName}</p>
          <h1 id="acc-title">{greeting(lang)}. {L("Mbikëqyrni institucionet.", "Oversee the institutions.")}</h1>
          <p>{L("Çdo ndryshim statusi regjistrohet si version i ri në Registry. Certifikatat e regjistruara më parë ruajnë statusin e asaj dite.", "Every status change is registered as a new version in the Registry. Certificates registered earlier keep that day's status.")}</p>
        </div>
      </section>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {ok && <div className="u-alert ok" role="status">{ok}</div>}

      <div className="u-kpis u-enter-2">
        <Kpi icon={Building2} tone="dark" label={L("Institucione gjithsej", "Institutions in total")} value={issuers === null ? null : issuers.length} />
        <Kpi icon={CircleCheck} tone="ok" label={SL.accredited} value={issuers === null ? null : count("accredited")} share={issuers?.length ? count("accredited") / issuers.length : 0} />
        <Kpi icon={CirclePause} tone="warn" label={SL.suspended} value={issuers === null ? null : count("suspended")} share={issuers?.length ? count("suspended") / issuers.length : 0} />
        <Kpi icon={CircleX} tone="err" label={SL.withdrawn} value={issuers === null ? null : count("withdrawn")} share={issuers?.length ? count("withdrawn") / issuers.length : 0} />
      </div>
      {issuers && issuers.length > 0 && (
        <div className="u-card u-enter-3">
          <div className="u-section-title"><div><b>{L("Gjendja e regjistrit", "State of the register")}</b><small>{L("Shpërndarja e institucioneve sipas statusit aktual", "Institutions by current status")}</small></div></div>
          <div className="u-distro" role="img" aria-label={L("Shpërndarja sipas statusit", "Distribution by status")}>
            <span style={{ width: `${(count("accredited") / issuers.length) * 100}%`, background: "var(--ok)" }} />
            <span style={{ width: `${(count("suspended") / issuers.length) * 100}%`, background: "#e6a23c" }} />
            <span style={{ width: `${(count("withdrawn") / issuers.length) * 100}%`, background: "var(--err)" }} />
          </div>
          <ul className="u-legend" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
            <li><i style={{ background: "var(--ok)" }} />{SL.accredited}<b>{count("accredited")}</b></li>
            <li><i style={{ background: "#e6a23c" }} />{SL.suspended}<b>{count("suspended")}</b></li>
            <li><i style={{ background: "var(--err)" }} />{SL.withdrawn}<b>{count("withdrawn")}</b></li>
          </ul>
        </div>
      )}
      <h2 className="u-h2" style={{ margin: "8px 0 16px" }}>{L("Institucionet", "Institutions")}</h2>

      {issuers === null && !err && <div className="u-org-grid">{[0, 1].map((i) => <div key={i} className="u-skel block" style={{ height: 150 }} />)}</div>}
      {issuers && issuers.length === 0 && <div className="u-card u-empty"><b>{L("Asnjë institucion ende", "No institutions yet")}</b>{L("Institucionet shtohen nga seed-i.", "Institutions are added by the seed.")}</div>}
      {issuers && issuers.length > 0 && (
        <div className="u-org-grid">
          {issuers.map((i) => (
            <article key={i.issuerId} className={`u-org-card ${i.status}`} aria-label={i.name}>
              <header>
                <span className="u-org-ava" aria-hidden>{i.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}</span>
                <div style={{ minWidth: 0 }}><h3>{i.name}</h3><span className="u-mono u-muted">{i.issuerId}</span></div>
              </header>
              <dl className="u-dl" style={{ fontSize: 13 }}>
                <dt>{L("Statusi", "Status")}</dt><dd><IssuerStatusBadge s={i.status} /></dd>
                <dt>{L("Versioni", "Version")}</dt><dd>v{i.version}</dd>
              </dl>
              <footer>
                <span className="u-muted">{L("Version i ri në Registry", "New version in the Registry")}</span>
                <button className="u-btn ghost small" onClick={() => { setOk(""); setEdit(i); }}><Settings2 size={14} aria-hidden /> {L("Ndrysho statusin", "Change status")}</button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <div className="u-note" style={{ marginTop: 20 }}>
        <h3><Info size={15} aria-hidden /> {L("Si ndikon statusi te verifikimi", "How the status affects verification")}</h3>
        <div className="u-legend">
          <div><IssuerStatusBadge s="accredited" /> {L("certifikatat e reja dalin të gjelbra.", "new certificates show green.")}</div>
          <div><IssuerStatusBadge s="suspended" /> {L(`certifikatat e regjistruara pas pezullimit dalin të kuqe ("jo i akredituar në atë ditë"); të mëparshmet mbeten të gjelbra me shënimin "i pezulluar që nga …".`, `certificates registered after the suspension show red ("not accredited on that day"); earlier ones stay green with the note "suspended since …".`)}</div>
          <div><IssuerStatusBadge s="withdrawn" /> {L("njësoj si pezullimi, por përfundimisht.", "same as suspension, but final.")}</div>
        </div>
      </div>
      <p className="u-muted" style={{ marginTop: 14 }}>{L("Në demo, akreditori jemi ne (një portofol i vetëm nënshkruan të gjitha shkrimet). E themi këtë në video dhe në raport.", "In the demo, we are the accreditor (one wallet signs every write). We say so in the video and the report.")}</p>
      {edit && (
        <StatusDialog
          issuer={edit}
          onClose={() => setEdit(null)}
          onDone={(u) => {
            setIssuers((all) => all?.map((x) => (x.issuerId === u.issuerId ? u : x)) ?? null);
            setEdit(null);
            setOk(L(`${u.name}: tani "${SL[u.status]}" (v${u.version}).`, `${u.name}: now "${SL[u.status]}" (v${u.version}).`));
            toast.success(`${u.name}: ${SL[u.status]}`, { description: L(`Regjistruar si versioni v${u.version}`, `Registered as version v${u.version}`) });
          }}
        />
      )}
    </>
  );
}


function StatusDialog({ issuer, onClose, onDone }: { issuer: IssuerSummary; onClose: () => void; onDone: (i: IssuerSummary) => void }) {
  const [status, setStatus] = useState<IssuerStatus>(issuer.status === "accredited" ? "suspended" : "accredited");
  const { L } = useLang();
  const SL = useStatusLabel();
  const HINT: Record<IssuerStatus, string> = {
    accredited: L("Certifikatat e reja dalin të gjelbra.", "New certificates show green."),
    suspended: L("Certifikatat e reja dalin të kuqe; të mëparshmet mbeten të vlefshme.", "New certificates show red; earlier ones stay valid."),
    withdrawn: L("Si pezullimi, por përfundimisht.", "Like suspension, but final."),
  };
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const same = status === issuer.status;

  async function go() {
    if (same) { setErr(L("Zgjidhni një status tjetër.", "Choose a different status.")); return; }
    if (!effectiveFrom) { setErr(L("Zgjidhni datën.", "Choose the date.")); return; }
    if (!ref.trim()) { setErr(L("Shkruani referencën e vendimit të akreditimit (p.sh. numrin e vendimit).", "Enter the accreditation decision reference (e.g. the decision number).")); return; }
    setBusy(true); setErr("");
    try { onDone(await api.setIssuerStatus(issuer.issuerId, { status, effectiveFrom, accreditationRef: ref.trim() })); }
    catch (e) { setErr(errorText(e)); setBusy(false); }
  }

  return (
    <Dialog icon={<Settings2 size={22} />} title={L(`Statusi i ${issuer.name}`, `Status of ${issuer.name}`)} onClose={busy ? () => {} : onClose}>
      <p className="u-muted" style={{ marginTop: 0 }}>{L(`Tani: ${SL[issuer.status]}. Certifikatat e reja pas këtij ndryshimi do të dalin të kuqe nëse statusi nuk është "i akredituar".`, `Now: ${SL[issuer.status]}. New certificates after this change will show red unless the status is "accredited".`)}</p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <div className="u-grid2" style={{ gridTemplateColumns: "1fr" }}>
        <fieldset className="u-field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: 13, color: "var(--u-ink-2)", marginBottom: 6 }}>{L("Statusi i ri", "New status")}</legend>
          <div className="u-radio-cards">
            {(["accredited", "suspended", "withdrawn"] as IssuerStatus[]).map((s) => (
              <label key={s} className="u-radio-card">
                <input type="radio" name="status" value={s} checked={status === s} disabled={s === issuer.status} onChange={() => setStatus(s)} />
                <span><b>{SL[s]}{s === issuer.status ? L(" (tani)", " (current)") : ""}</b><small>{HINT[s]}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="u-field"><span>{L("Në fuqi nga", "Effective from")}</span>
          <input className="u-input" type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} /></label>
        <label className="u-field"><span>{L("Referenca e vendimit", "Decision reference")} <small>{L("(e detyrueshme, shkon në Regjistër)", "(required, goes to the Registry)")}</small></span>
          <input className="u-input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={L("p.sh. DEMO-ACC-2026-SUSP-03", "e.g. DEMO-ACC-2026-SUSP-03")} maxLength={60} /></label>
      </div>
      <div className="u-row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
        <button className="u-btn ghost" onClick={onClose} disabled={busy}>{L("Anulo", "Cancel")}</button>
        <button className={`u-btn ${status === "accredited" ? "" : "danger"}`} onClick={go} disabled={busy || same || !ref.trim()}>{busy && <Spinner />}{L("Ruaj", "Save")}</button>
      </div>
    </Dialog>
  );
}
