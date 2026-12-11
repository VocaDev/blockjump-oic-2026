"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { api } from "@/lib/api/client";
import { ArrowUpRight, FileBadge, FilePen, FileSpreadsheet, FileX2, Layers, Plus, RefreshCw, Search, ShieldCheck } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, Skeleton, useTitle } from "./_ui/components";
import { errorText } from "./_ui/hooks";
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
  useTitle("Certifikatat");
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

  const STATS: { k: Filter; label: string; icon: typeof Layers; tone: string }[] = [
    { k: "all", label: "Gjithsej", icon: Layers, tone: "" },
    { k: "active", label: "Aktive", icon: ShieldCheck, tone: "blue" },
    { k: "corrected", label: "Të korrigjuara", icon: FilePen, tone: "amber" },
    { k: "revoked", label: "Të revokuara", icon: FileX2, tone: "red" },
  ];
  const FILTERS: [Filter, string][] = [["all", "Të gjitha"], ["active", "Aktive"], ["corrected", "Korrigjuar"], ["revoked", "Revokuar"]];

  return (
    <>
      <div className="u-page-head">
        <div>
          <p className="u-eyebrow">{issuer?.name ?? "Institucioni"}</p>
          <h1 className="u-h1">Certifikatat</h1>
          <p className="u-sub" style={{ margin: 0 }}>Çdo certifikatë ka një kod QR që punëdhënësit e kontrollojnë falas.</p>
        </div>
        <div className="u-row" style={{ gap: 8 }}>
          <Link href="/issuer/bulk" className="u-btn ghost"><FileSpreadsheet size={16} aria-hidden /> CSV</Link>
          <Link href="/issuer/issue" className="u-btn"><Plus size={16} aria-hidden /> Lësho certifikatë</Link>
        </div>
      </div>

      <NotAccreditedBanner issuer={issuer} />
      {err && (
        <div className="u-alert err" role="alert">
          {err} <button className="u-btn ghost small" onClick={load} style={{ marginLeft: 8 }}><RefreshCw size={14} aria-hidden /> Provo përsëri</button>
        </div>
      )}

      <div className="u-stats" aria-label="Përmbledhje">
        {certs === null && !err
          ? STATS.map((s) => <div key={s.k} className="u-skel block" />)
          : STATS.map((s) => (
              <button key={s.k} type="button" className={`u-stat ${filter === s.k ? "on" : ""}`} aria-pressed={filter === s.k} onClick={() => setFilter(s.k)} disabled={!certs?.length}>
                <span className={`u-stat-ico ${s.tone}`} aria-hidden><s.icon size={16} /></span>
                <b>{counts[s.k]}</b><span>{s.label}</span>
              </button>
            ))}
      </div>

      <div className="u-dash">
        <div className="u-card flush" style={{ marginBottom: 0 }}>
          {certs && certs.length > 0 && (
            <div className="u-toolbar">
              <div className="u-search">
                <Search size={16} aria-hidden />
                <input className="u-input" type="search" placeholder="Kërko me kod, emër ose program" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Kërko certifikata" />
              </div>
              <div className="u-seg" role="group" aria-label="Filtro sipas gjendjes">
                {FILTERS.map(([k, label]) => (
                  <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label} <em>{counts[k]}</em></button>
                ))}
              </div>
            </div>
          )}
          {certs === null && !err && <div className="u-skel-rows"><Skeleton rows={6} /></div>}
          {certs && certs.length === 0 && (
            <div className="u-empty">
              <div className="u-empty-ico"><FileBadge size={26} aria-hidden /></div>
              <b>Ende s'keni lëshuar asnjë certifikatë</b>
              Lëshoni të parën: merr më pak se një minutë dhe del me kod QR.
              <div className="u-row" style={{ marginTop: 16, justifyContent: "center" }}>
                <Link href="/issuer/issue" className="u-btn">Lësho të parën</Link>
                <Link href="/issuer/bulk" className="u-btn ghost">Ngarko një listë CSV</Link>
              </div>
            </div>
          )}
          {certs && certs.length > 0 && shown.length === 0 && (
            <div className="u-empty">
              <div className="u-empty-ico"><Search size={24} aria-hidden /></div>
              <b>Asgjë nuk përputhet</b>Provoni një kod tjetër ose pjesë të emrit.
              <div style={{ marginTop: 12 }}><button className="u-btn ghost small" onClick={() => { setQ(""); setFilter("all"); }}>Pastro filtrat</button></div>
            </div>
          )}
          {shown.length > 0 && (
            <table className="u-table stack">
              <caption className="u-sr">Certifikatat. Zgjidhni një rresht për të parë provën në blockchain.</caption>
              <thead><tr><th>Kodi</th><th>Mbajtësi</th><th>Lëshuar</th><th>Gjendja</th><th><span className="u-sr">Hap</span></th></tr></thead>
              <tbody>
                {shown.map((c) => (
                  <tr key={c.code} className={`u-tr-link ${sel === c.code ? "sel" : ""}`} onClick={() => pick(c)} onKeyDown={(e) => onKey(e, c)} tabIndex={0} aria-selected={sel === c.code}>
                    <td data-label="Kodi"><span className="u-mono u-cell-main">{c.code}</span></td>
                    <td data-label="Mbajtësi"><span><span className="u-cell-main">{c.holderName}</span><span className="u-cell-sub">{c.programme}</span></span></td>
                    <td data-label="Lëshuar" className="u-mono">{c.issuedOn}</td>
                    <td data-label="Gjendja">
                      <CertStatusBadge c={c} />
                      {!c.readBack && <span className="u-badge red" style={{ marginLeft: 4 }}>Pa konfirmim zinxhiri</span>}
                    </td>
                    <td data-label="Detajet">
                      <Link className="u-btn ghost small" href={`/issuer/certs/${encodeURIComponent(c.code)}`} onClick={(e) => e.stopPropagation()} aria-label={`Hap ${c.code}`}>
                        Hap <ArrowUpRight size={14} aria-hidden />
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
