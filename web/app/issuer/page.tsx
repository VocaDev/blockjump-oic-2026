"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { api } from "@/lib/api/client";
import { FileBadge, FileSpreadsheet, Plus, RefreshCw, Search } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, Skeleton, useTitle } from "./_ui/components";
import { errorText } from "./_ui/hooks";
import { useLang } from "./_ui/lang";
import { NotAccreditedBanner } from "./_ui/NotAccreditedBanner";
import { ProofPanel } from "./_ui/ProofPanel";
import { useOwnIssuer } from "./_ui/useOwnIssuer";

type Filter = "all" | "active" | "corrected" | "revoked";
const isCorrected = (c: CertSummary) => c.status === "active" && c.version > 1;
const match: Record<Filter, (c: CertSummary) => boolean> = {
  all: () => true,
  active: (c) => c.status === "active",
  corrected: isCorrected,
  revoked: (c) => c.status === "revoked",
};

export default function IssuerDashboard() {
  const { L } = useLang();
  useTitle(L("Certifikatat", "Certificates"));
  const issuer = useOwnIssuer();
  const [certs, setCerts] = useState<CertSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sel, setSel] = useState<string | null>(null);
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
      <div className="u-page-head">
        <div>
          <h1 className="u-h1">{L("Certifikatat", "Certificates")}</h1>
          <p className="u-sub" style={{ margin: 0 }}>{issuer?.name ? `${issuer.name}. ` : ""}{L("Çdo certifikatë ka një kod QR që punëdhënësit e kontrollojnë falas.", "Every certificate has a QR code that employers check for free.")}</p>
        </div>
        <div className="u-row" style={{ gap: 8 }}>
          <Link href="/issuer/bulk" className="u-btn ghost"><FileSpreadsheet size={16} aria-hidden /> {L("Certifikatat e klasës", "Class certificates")}</Link>
          <Link href="/issuer/issue" className="u-btn"><Plus size={16} aria-hidden /> {L("Lësho certifikatë", "Issue certificate")}</Link>
        </div>
      </div>

      <NotAccreditedBanner issuer={issuer} />
      {err && (
        <div className="u-alert err" role="alert">
          {err} <button className="u-btn ghost small" onClick={load} style={{ marginLeft: 8 }}><RefreshCw size={14} aria-hidden /> {L("Provo përsëri", "Try again")}</button>
        </div>
      )}

      {/* Ledger strip: the counts are also the filter. */}
      <div className="u-ledger" role="group" aria-label={L("Filtro sipas gjendjes", "Filter by status")}>
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} disabled={certs === null}>
            <span className="u-ledger-n">{certs === null ? "–" : counts[k]}</span>
            <span className="u-ledger-l">{label}</span>
          </button>
        ))}
      </div>

      <div className="u-dash">
        <div className="u-card flush" style={{ marginBottom: 0 }}>
          {certs && certs.length > 0 && (
            <div className="u-toolbar">
              <div className="u-search">
                <Search size={16} aria-hidden />
                <input className="u-input" type="search" placeholder={L("Kodi, emri ose programi", "Code, name or programme")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={L("Kërko certifikata", "Search certificates")} />
              </div>
              <span className="u-muted" aria-live="polite">{L(`${shown.length} nga ${certs.length}`, `${shown.length} of ${certs.length}`)}</span>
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
                {shown.map((c) => (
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
        </div>
        <aside ref={proofRef} style={{ scrollMarginTop: 72 }}>
          <ProofPanel code={sel} />
        </aside>
      </div>
    </>
  );
}
