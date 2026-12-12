"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import type { IssuerStatus, IssuerSummary } from "@/lib/api/types";
import { hasExpired } from "@/lib/certs/dates";
import { isNui, isVerified } from "@/lib/issuers/details";
import { Building2, CircleCheck, CirclePause, CircleX, Settings2 } from "lucide-react";
import { Dialog, IssuerStatusBadge, Spinner, useStatusLabel, useTitle } from "../issuer/_ui/components";
import { useLang } from "../issuer/_ui/lang";
import { errorText } from "../issuer/_ui/hooks";
import { useIssuerMe } from "../issuer/_ui/me-context";
import { Kpi } from "../issuer/_ui/viz";
import { greeting } from "../issuer/_ui/greet";

type Action = "mark" | "suspend" | "reinstate" | "setAccreditation" | "removeAccreditation";

export default function VerifierPanel() {
  const [issuers, setIssuers] = useState<IssuerSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState<IssuerSummary | null>(null);
  const [edit, setEdit] = useState<{ issuer: IssuerSummary; action: Action } | null>(null);
  const { L, t, lang } = useLang();
  const SL = useStatusLabel();
  const me = useIssuerMe();
  useTitle(t("verifier.title"));

  useEffect(() => { api.listIssuers().then(setIssuers, (e) => setErr(errorText(e))); }, []);

  const count = (st: IssuerStatus) => issuers?.filter((i) => st === "verified" ? isVerified(i.status) : i.status === st).length ?? 0;
  const stats = [
    { status: "verified", colour: "var(--ok)" },
    { status: "suspended", colour: "#e6a23c" },
    { status: "withdrawn", colour: "var(--err)" },
    { status: "pending", colour: "var(--muted)" },
  ] as const;

  function action(issuer: IssuerSummary, name: Action) {
    return <button type="button" className="u-btn ghost small" onClick={() => { setSaved(null); setEdit({ issuer, action: name }); }}>{t(`verifier.${name}`)}</button>;
  }

  return (
    <>
      <section className="u-welcome u-enter" aria-labelledby="acc-title">
        <div>
          <p className="u-eyebrow">{t("role.schoolVerifier")} · {me?.orgName}</p>
          <h1 id="acc-title">{greeting(lang)}. {t("verifier.title")}</h1>
          <p>{t("verifier.intro")}</p>
        </div>
      </section>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {saved && <div className="u-alert ok" role="status">{t("verifier.updated", { school: saved.name, version: saved.version })}</div>}

      <div className="u-kpis u-enter-2">
        <Kpi icon={Building2} tone="dark" label={t("verifier.total")} value={issuers?.length ?? null} />
        <Kpi icon={CircleCheck} tone="ok" label={SL.verified} value={issuers ? count("verified") : null} share={issuers?.length ? count("verified") / issuers.length : 0} />
        <Kpi icon={CirclePause} tone="warn" label={SL.suspended} value={issuers ? count("suspended") : null} share={issuers?.length ? count("suspended") / issuers.length : 0} />
        <Kpi icon={CircleX} tone="err" label={SL.withdrawn} value={issuers ? count("withdrawn") : null} share={issuers?.length ? count("withdrawn") / issuers.length : 0} />
      </div>
      {issuers && issuers.length > 0 && (
        <div className="u-card u-enter-3">
          <div className="u-section-title"><div><b>{t("verifier.register")}</b><small>{t("verifier.distribution")}</small></div></div>
          <div className="u-distro" role="img" aria-label={t("verifier.distribution")}>
            {stats.map(({ status, colour }) => <span key={status} style={{ width: `${count(status) / issuers.length * 100}%`, background: colour }} />)}
          </div>
          <ul className="u-legend" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
            {stats.map(({ status, colour }) => <li key={status}><i style={{ background: colour }} />{SL[status]}<b>{count(status)}</b></li>)}
          </ul>
        </div>
      )}
      <h2 className="u-h2" style={{ margin: "8px 0 16px" }}>{t("verifier.schools")}</h2>

      {issuers === null && !err && <div className="u-org-grid">{[0, 1].map((i) => <div key={i} className="u-skel block" style={{ height: 150 }} />)}</div>}
      {issuers && issuers.length === 0 && <div className="u-card u-empty"><b>{t("verifier.empty")}</b></div>}
      {issuers && issuers.length > 0 && (
        <div className="u-org-grid">
          {issuers.map((i) => (
            <article key={i.issuerId} className={`u-org-card ${i.status}`} aria-label={i.name}>
              <header>
                <span className="u-org-ava" aria-hidden>{i.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}</span>
                <div style={{ minWidth: 0 }}><h3>{i.name}</h3><span className="u-mono u-muted">{i.issuerId}</span></div>
              </header>
              <dl className="u-dl" style={{ fontSize: 13 }}>
                <dt>{t("school.status")}</dt><dd><IssuerStatusBadge s={i.status} /></dd>
                <dt>NUI</dt><dd><span className="u-mono">{i.nui ?? "—"}</span>{" "}<a href="https://arbk.rks-gov.net/" target="_blank" rel="noopener">{t("verifier.arbk")}</a></dd>
                <dt>{t("school.email.label")}</dt><dd>{i.emailVerified ? <span className="u-badge green">{t("school.email.verifiedDomain", { domain: i.emailDomain ?? "" })}</span> : <span className="u-badge amber">{t("school.email.notVerified")}</span>}</dd>
                <dt>{L("Versioni", "Version")}</dt><dd>v{i.version}</dd>
              </dl>
              {i.accreditation && <div><span className="u-badge grey">{t(hasExpired(i.accreditation.validUntil) ? "school.accreditationExpired" : "school.accreditation", i.accreditation)}</span></div>}
              <footer>
                {i.status === "pending" && action(i, "mark")}
                {(i.status === "suspended" || i.status === "withdrawn") && action(i, "reinstate")}
                {i.status !== "suspended" && i.status !== "withdrawn" && action(i, "suspend")}
                {action(i, "setAccreditation")}
                {i.accreditation && action(i, "removeAccreditation")}
              </footer>
            </article>
          ))}
        </div>
      )}
      {edit && <ActionDialog {...edit} onClose={() => setEdit(null)} onDone={(updated) => {
        setIssuers((all) => all?.map((issuer) => issuer.issuerId === updated.issuerId ? updated : issuer) ?? null);
        setEdit(null);
        setSaved(updated);
      }} />}
    </>
  );
}

function ActionDialog({ issuer, action, onClose, onDone }: { issuer: IssuerSummary; action: Action; onClose: () => void; onDone: (i: IssuerSummary) => void }) {
  const { t } = useLang();
  const [body, setBody] = useState(issuer.accreditation?.body ?? "");
  const [reference, setReference] = useState(issuer.accreditation?.reference ?? "");
  const [validUntil, setValidUntil] = useState(issuer.accreditation?.validUntil ?? "");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const verifies = action === "mark" || action === "reinstate";
  const needsNui = verifies && !isNui(issuer.nui);
  const needsEmail = verifies && !issuer.emailVerified;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy || needsNui || needsEmail) return;
    setBusy(true);
    setErr("");
    try {
      const id = issuer.issuerId;
      if (action === "setAccreditation") onDone(await api.setIssuerAccreditation(id, { body, reference, validUntil }));
      else if (action === "removeAccreditation") onDone(await api.removeIssuerAccreditation(id));
      else {
        const effectiveFrom = new Date().toISOString().slice(0, 10);
        onDone(await api.setIssuerStatus(id, action === "suspend"
          ? { status: "suspended", effectiveFrom, reason }
          : { status: "verified", effectiveFrom }));
      }
    } catch (e) {
      setErr(errorText(e));
      setBusy(false);
    }
  }

  return (
    <Dialog icon={<Settings2 size={22} />} title={t(`verifier.${action}`)} onClose={busy ? () => {} : onClose}>
      <p className="u-muted">{issuer.name}</p>
      {needsNui && <p className="u-alert warn">{t("verifier.needsNui")}</p>}
      {needsEmail && <p className="u-alert warn">{t("verifier.needsEmail")}</p>}
      {err && <div className="u-alert err" role="alert">{err}</div>}
      <form onSubmit={save}>
        {action === "suspend" && <label className="u-field"><span>{t("verifier.reason")}</span>
          <input className="u-input" value={reason} onChange={(e) => setReason(e.target.value)} required maxLength={200} />
        </label>}
        {action === "setAccreditation" && (
          <div className="u-grid2" style={{ gridTemplateColumns: "1fr" }}>
            <label className="u-field"><span>{t("verifier.body")}</span><input className="u-input" value={body} onChange={(e) => setBody(e.target.value)} required maxLength={120} /></label>
            <label className="u-field"><span>{t("verifier.reference")}</span><input className="u-input" value={reference} onChange={(e) => setReference(e.target.value)} required maxLength={60} /></label>
            <label className="u-field"><span>{t("verifier.validUntil")}</span><input className="u-input" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} required /></label>
          </div>
        )}
        <div className="u-row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
          <button className="u-btn ghost" type="button" onClick={onClose} disabled={busy}>{t("school.cancel")}</button>
          <button className={`u-btn ${action === "suspend" || action === "removeAccreditation" ? "danger" : ""}`} type="submit" disabled={busy || needsNui || needsEmail}>{busy && <Spinner />}{t(`verifier.${action}`)}</button>
        </div>
      </form>
    </Dialog>
  );
}
