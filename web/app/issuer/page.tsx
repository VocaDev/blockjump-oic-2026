"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { api } from "@/lib/api/client";
import { Ban, BadgeCheck, FileBadge, FileSpreadsheet, Files, Globe, PencilLine, Plus, RefreshCw, Search, Sparkles } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, Skeleton, useStatusLabel, useTitle } from "./_ui/components";
import { errorText } from "./_ui/hooks";
import { useLang } from "./_ui/lang";
import { useIssuerMe } from "./_ui/me-context";
import { BarChart, Donut, Kpi } from "./_ui/viz";
import { greeting, lastMonths } from "./_ui/greet";
import { NotAccreditedBanner } from "./_ui/NotAccreditedBanner";
import { ProofPanel } from "./_ui/ProofPanel";
import { CheckedBy } from "./_ui/CheckedBy";
import { useOwnIssuer } from "./_ui/useOwnIssuer";

const PAGE = 20; // rows shown at a time; the rest is behind "Show more" or the search
type Filter = "all" | "active" | "corrected" | "revoked";
const isCorrected = (c: CertSummary) => c.status === "active" && c.version > 1;
const match: Record<Filter, (c: CertSummary) => boolean> = {
  all: () => true,
  active: (c) => c.status === "active",
  corrected: isCorrected,
  revoked: (c) => c.status === "revoked",
};

export default function IssuerDashboard() {
  const { L, lang } = useLang();
  const me = useIssuerMe();
  const SL = useStatusLabel();
  useTitle(L("Paneli", "Dashboard"));
  const issuer = useOwnIssuer();
  const [certs, setCerts] = useState<CertSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sel, setSel] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const proofRef = useRef<HTMLElement>(null);

  const load = () => { setErr(""); setCerts(null); api.listCerts().then(setCerts, (e) => setErr(errorText(e))); };
  useEffect(load, []);

  const counts = useMemo(() => {
    const c = certs ?? [];
    return { all: c.length, active: c.filter(match.active).length, corrected: c.filter(isCorrected).length, revoked: c.filter(match.revoked).length };
  }, [certs]);

  const shown = useMemo(() => {
    if (!certs) return [];
    const n = q.trim().toLowerCase().replace(/\s+/g, "");
    return certs
      .filter(match[filter])
      .filter((c) => !n || `${c.code}${c.holderName}${c.programme}`.toLowerCase().replace(/\s+/g, "").includes(n))
      .sort((a, b) => b.issuedOn.localeCompare(a.issuedOn));
  }, [certs, q, filter]);

  useEffect(() => setLimit(PAGE), [q, filter]);

  const months = useMemo(() => {
    const ms = lastMonths(lang, 6);
    return ms.map((m) => ({ label: m.label, value: (certs ?? []).filter((c) => c.issuedOn.startsWith(m.key)).length }));
  }, [certs, lang]);
  const recent = useMemo(() => [...(certs ?? [])].sort((a, b) => b.issuedOn.localeCompare(a.issuedOn) || b.version - a.version).slice(0, 5), [certs]);
  const confirmed = (certs ?? []).filter((c) => c.readBack).length;
  const total = counts.all || 1;

  // The proof panel starts on the newest certificate, so the page never opens empty.
  useEffect(() => { if (!sel && certs?.length) setSel([...certs].sort((a, b) => b.issuedOn.localeCompare(a.issuedOn))[0].code); }, [certs, sel]);

  const pick = (c: CertSummary) => {
    setSel(c.code);
    if (window.matchMedia("(max-width: 1179px)").matches) proofRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const onKey = (e: KeyboardEvent, c: CertSummary) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(c); } };

  const FILTERS: [Filter, string][] = [
    ["all", L("Të gjitha", "All")],
    ["active", L("Aktive", "Active")],
    ["corrected", L("Të korrigjuara", "Corrected")],
    ["revoked", L("Të revokuara", "Revoked")],
  ];

  return (
    <>
      <section className="u-welcome u-enter" aria-labelledby="welcome-title">
        <div>
          <p className="u-eyebrow">{issuer?.name ?? me?.orgName}</p>
          <h1 id="welcome-title">{greeting(lang)}, {me?.email.split("@")[0]}.</h1>
          <p>{L("Lëshoni diploma me kod QR, ndiqni gjendjen e tyre dhe shihni provën në zinxhir për secilën.", "Issue diplomas with a QR code, follow their status and see the on-chain proof for each one.")}</p>
          {issuer && (
            <span className={`u-welcome-status ${issuer.status === "accredited" ? "" : issuer.status === "suspended" ? "warn" : "bad"}`}><i aria-hidden />{SL[issuer.status]} · v{issuer.version}</span>
          )}
          {certs && <p style={{ margin: "10px 0 0" }}><CheckedBy count={certs.reduce((n, c) => n + (c.checkedCount ?? 0), 0)} lastAt={certs.map((c) => c.lastCheckedAt ?? "").sort().at(-1) || undefined} /></p>}
          <div className="u-row">
            <Link href="/issuer/issue" className="u-btn cyan"><Plus size={16} aria-hidden /> {L("Lësho certifikatë", "Issue certificate")}</Link>
            <Link href="/issuer/bulk" className="u-btn ghost"><FileSpreadsheet size={16} aria-hidden /> {L("Certifikatat e klasës", "Class certificates")}</Link>
            {issuer && <Link href={`/s/${issuer.issuerId}`} className="u-btn ghost"><Globe size={16} aria-hidden /> {L("Faqja publike e shkollës", "Public school page")}</Link>}
          </div>
        </div>
        <svg className="u-welcome-art" viewBox="0 0 340 220" aria-hidden>
          <defs><linearGradient id="wl" x1="0" x2="1"><stop offset="0" stopColor="#4a6cff" stopOpacity=".2" /><stop offset="1" stopColor="#3edcff" stopOpacity=".8" /></linearGradient></defs>
          {[[40, 170], [110, 120], [180, 150], [250, 80], [310, 110]].map(([x, y], i, a) => i < a.length - 1 ? <line key={i} x1={x} y1={y} x2={a[i + 1][0]} y2={a[i + 1][1]} stroke="url(#wl)" strokeWidth="2" /> : null)}
          {[[40, 170], [110, 120], [180, 150], [250, 80], [310, 110]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="14" fill="#3edcff" opacity=".12" /><circle cx={x} cy={y} r="5" fill={i === 3 ? "#3edcff" : "#a9bbff"} /></g>)}
          <rect x="200" y="20" width="120" height="46" rx="12" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.14)" />
          <circle cx="222" cy="43" r="9" fill="#3edcff" /><rect x="238" y="35" width="66" height="6" rx="3" fill="rgba(255,255,255,.5)" /><rect x="238" y="46" width="44" height="5" rx="2.5" fill="rgba(255,255,255,.25)" />
        </svg>
      </section>

      <NotAccreditedBanner issuer={issuer} />
      {err && (
        <div className="u-alert err" role="alert">
          {err} <button className="u-btn ghost small" onClick={load} style={{ marginLeft: 8 }}><RefreshCw size={14} aria-hidden /> {L("Provo përsëri", "Try again")}</button>
        </div>
      )}

      {/* KPI tiles: real counts from GET /api/certs; they also filter the table. */}
      <div className="u-kpis u-enter-2" role="group" aria-label={L("Filtro sipas gjendjes", "Filter by status")}>
        <Kpi icon={Files} tone="dark" label={L("Të gjitha certifikatat", "All certificates")} value={certs === null ? null : counts.all} share={certs ? confirmed / total : 0} pressed={filter === "all"} onClick={() => setFilter("all")} disabled={certs === null} />
        <Kpi icon={BadgeCheck} tone="ok" label={L("Aktive", "Active")} value={certs === null ? null : counts.active} share={counts.active / total} pressed={filter === "active"} onClick={() => setFilter("active")} disabled={certs === null} />
        <Kpi icon={PencilLine} tone="warn" label={L("Të korrigjuara", "Corrected")} value={certs === null ? null : counts.corrected} share={counts.corrected / total} pressed={filter === "corrected"} onClick={() => setFilter("corrected")} disabled={certs === null} />
        <Kpi icon={Ban} tone="err" label={L("Të revokuara", "Revoked")} value={certs === null ? null : counts.revoked} share={counts.revoked / total} pressed={filter === "revoked"} onClick={() => setFilter("revoked")} disabled={certs === null} />
      </div>

      {certs && certs.length > 0 && (
        <div className="u-cols u-enter-3">
          <section className="u-card" style={{ marginBottom: 0 }} aria-labelledby="chart-title">
            <div className="u-section-title"><div><b id="chart-title">{L("Lëshimet sipas muajit", "Issued per month")}</b><small>{L("Gjashtë muajt e fundit, sipas datës së lëshimit", "Last six months, by issue date")}</small></div></div>
            <BarChart data={months} label={L("Certifikata të lëshuara sipas muajit", "Certificates issued per month")} />
            <div className="u-sep" style={{ margin: "18px 0" }}>{L("Gjendja", "Status")}</div>
            <Donut
              total={counts.all}
              centerLabel={L("gjithsej", "total")}
              label={L("Shpërndarja sipas gjendjes", "Distribution by status")}
              parts={[
                { label: L("Aktive", "Active"), value: counts.active - counts.corrected, color: "#0a9b6c" },
                { label: L("Të korrigjuara", "Corrected"), value: counts.corrected, color: "#e6a23c" },
                { label: L("Të revokuara", "Revoked"), value: counts.revoked, color: "#d92a4b" },
              ]}
            />
            <p className="u-muted" style={{ margin: "14px 0 0" }}>{L(`${confirmed} nga ${counts.all} të konfirmuara nga zinxhiri (lexim pas shkrimit).`, `${confirmed} of ${counts.all} confirmed by the chain (read back after writing).`)}</p>
          </section>
          <section className="u-card" style={{ marginBottom: 0 }} aria-labelledby="recent-title">
            <div className="u-section-title"><div><b id="recent-title">{L("Aktiviteti i fundit", "Recent activity")}</b><small>{L("Certifikatat më të reja", "Newest certificates")}</small></div><Sparkles size={18} style={{ color: "var(--blue-600)" }} aria-hidden /></div>
            <ul className="u-feed">
              {recent.map((c) => (
                <li key={c.code}>
                  <span className={`dot ${c.status === "revoked" ? "err" : c.version > 1 ? "warn" : "ok"}`} aria-hidden>{c.status === "revoked" ? <Ban size={14} /> : c.version > 1 ? <PencilLine size={14} /> : <BadgeCheck size={14} />}</span>
                  <Link href={`/issuer/certs/${encodeURIComponent(c.code)}`} style={{ minWidth: 0 }}>
                    <b>{c.holderName}</b>
                    <span>{c.status === "revoked" ? L("U revokua", "Revoked") : c.version > 1 ? L(`U korrigjua (v${c.version})`, `Corrected (v${c.version})`) : L("U lëshua", "Issued")} · {c.programme}</span>
                  </Link>
                  <time className="u-num">{c.issuedOn}</time>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <div className="u-dash">
        <div className="u-card flush" style={{ marginBottom: 0 }}>
          {certs && certs.length > 0 && (
            <div className="u-toolbar">
              <div className="u-search">
                <Search size={16} aria-hidden />
                <input className="u-input" type="search" placeholder={L("Kodi, emri ose programi", "Code, name or programme")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={L("Kërko certifikata", "Search certificates")} />
              </div>
              <div className="u-chips" role="group" aria-label={L("Filtro sipas gjendjes", "Filter by status")}>
                {FILTERS.map(([k, label]) => <button key={k} type="button" className="u-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}<span className="n">{counts[k]}</span></button>)}
              </div>
              <span className="u-muted" aria-live="polite">{L(`${Math.min(limit, shown.length)} nga ${shown.length}${shown.length < certs.length ? ` (${certs.length} gjithsej)` : ""}`, `${Math.min(limit, shown.length)} of ${shown.length}${shown.length < certs.length ? ` (${certs.length} in total)` : ""}`)}</span>
            </div>
          )}
          {certs === null && !err && <div className="u-skel-rows"><Skeleton rows={6} /></div>}
          {certs && certs.length === 0 && (
            <div className="u-empty">
              <FileBadge size={28} aria-hidden className="u-empty-mark" />
              <b>{L("Ende s'keni lëshuar asnjë certifikatë", "You have not issued a certificate yet")}</b>
              {L("Lëshoni të parën: merr më pak se një minutë dhe del me kod QR.", "Issue the first one: it takes under a minute and comes with a QR code.")}
              <div className="u-row" style={{ marginTop: 16, justifyContent: "center" }}>
                <Link href="/issuer/issue" className="u-btn">{L("Lësho të parën", "Issue the first one")}</Link>
                <Link href="/issuer/bulk" className="u-btn ghost">{L("Lësho për një klasë", "Issue for a class")}</Link>
              </div>
            </div>
          )}
          {certs && certs.length > 0 && shown.length === 0 && (
            <div className="u-empty">
              <b>{L("Asgjë nuk përputhet", "Nothing matches")}</b>{L("Provoni një kod tjetër ose pjesë të emrit.", "Try another code or part of the name.")}
              <div style={{ marginTop: 12 }}><button className="u-btn ghost small" onClick={() => { setQ(""); setFilter("all"); }}>{L("Pastro filtrat", "Clear filters")}</button></div>
            </div>
          )}
          {shown.length > 0 && (
            <table className="u-table stack">
              <caption className="u-sr">{L("Certifikatat. Zgjidhni një rresht për të parë provën në blockchain.", "Certificates. Select a row to see its blockchain proof.")}</caption>
              <thead><tr><th>{L("Kodi", "Code")}</th><th>{L("Mbajtësi", "Holder")}</th><th>{L("Lëshuar", "Issued")}</th><th>{L("Gjendja", "Status")}</th><th><span className="u-sr">{L("Hap", "Open")}</span></th></tr></thead>
              <tbody>
                {shown.slice(0, limit).map((c) => (
                  <tr key={c.code} className={`u-tr-link ${sel === c.code ? "sel" : ""}`} onClick={() => pick(c)} onKeyDown={(e) => onKey(e, c)} tabIndex={0} aria-selected={sel === c.code}>
                    <td data-label={L("Kodi", "Code")}><span className="u-serial">{c.code}</span></td>
                    <td data-label={L("Mbajtësi", "Holder")}><span><span className="u-cell-main">{c.holderName}</span><span className="u-cell-sub">{c.programme}</span></span></td>
                    <td data-label={L("Lëshuar", "Issued")} className="u-num">{c.issuedOn}</td>
                    <td data-label={L("Gjendja", "Status")}>
                      <CertStatusBadge c={c} />
                      {!c.readBack && <span className="u-badge red" style={{ marginLeft: 4 }}>{L("Pa konfirmim zinxhiri", "Not confirmed on chain")}</span>}
                    </td>
                    <td data-label={L("Detajet", "Details")}>
                      <Link className="u-btn ghost small" href={`/issuer/certs/${encodeURIComponent(c.code)}`} onClick={(e) => e.stopPropagation()} aria-label={L(`Hap ${c.code}`, `Open ${c.code}`)}>
                        {L("Hap", "Open")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {shown.length > limit && (
            <div className="u-row" style={{ justifyContent: "center", padding: 14 }}>
              <button type="button" className="u-btn ghost small" onClick={() => setLimit(limit + PAGE)}>
                {L(`Shfaq ${Math.min(PAGE, shown.length - limit)} të tjera`, `Show ${Math.min(PAGE, shown.length - limit)} more`)} · {limit} / {shown.length}
              </button>
            </div>
          )}
        </div>
        <aside ref={proofRef} style={{ scrollMarginTop: 72 }}>
          <ProofPanel code={sel} />
        </aside>
      </div>
    </>
  );
}
