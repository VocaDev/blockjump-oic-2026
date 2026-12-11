"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import { FileBadge, Plus, Search } from "lucide-react";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge, Skeleton, useTitle } from "./_ui/components";
import { errorText } from "./_ui/hooks";
import { NotAccreditedBanner } from "./_ui/NotAccreditedBanner";
import { useOwnIssuer } from "./_ui/useOwnIssuer";

type Filter = "all" | "active" | "revoked";

export default function IssuerDashboard() {
  useTitle("Certifikatat");
  const router = useRouter();
  const issuer = useOwnIssuer();
  const [certs, setCerts] = useState<CertSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const load = () => { setErr(""); api.listCerts().then(setCerts, (e) => setErr(errorText(e))); };
  useEffect(load, []);

  const counts = useMemo(() => ({
    all: certs?.length ?? 0,
    active: certs?.filter((c) => c.status === "active").length ?? 0,
    revoked: certs?.filter((c) => c.status === "revoked").length ?? 0,
  }), [certs]);

  const shown = useMemo(() => {
    if (!certs) return [];
    const n = q.trim().toLowerCase().replace(/\s+/g, "");
    return certs
      .filter((c) => filter === "all" || c.status === filter)
      .filter((c) => !n || `${c.code}${c.holderName}${c.programme}`.toLowerCase().replace(/\s+/g, "").includes(n))
      .sort((a, b) => b.issuedOn.localeCompare(a.issuedOn));
  }, [certs, q, filter]);

  const open = (c: CertSummary) => router.push(`/issuer/certs/${encodeURIComponent(c.code)}`);

  return (
    <>
      <div className="u-row" style={{ marginBottom: 16 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 className="u-h1">Certifikatat</h1>
          <p className="u-sub" style={{ margin: 0 }}>Çdo certifikatë ka një kod QR që punëdhënësit e kontrollojnë falas.</p>
        </div>
        <Link href="/issuer/issue" className="u-btn"><Plus size={16} aria-hidden /> Lësho certifikatë</Link>
      </div>

      <NotAccreditedBanner issuer={issuer} />
      {err && (
        <div className="u-alert err" role="alert">
          {err} <button className="u-btn ghost small" onClick={load} style={{ marginLeft: 8 }}>Provo përsëri</button>
        </div>
      )}

      {certs && certs.length > 0 && (
        <div className="u-stats" role="tablist" aria-label="Filtro sipas gjendjes">
          {([["all", "Gjithsej"], ["active", "Aktive"], ["revoked", "Të revokuara"]] as [Filter, string][]).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={filter === k} className={`u-stat ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>
              <b>{counts[k]}</b><span>{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="u-card">
        {certs && certs.length > 0 && (
          <div style={{ position: "relative", marginBottom: 12 }}>
            <Search size={16} aria-hidden style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8a929e" }} />
            <input className="u-input" type="search" placeholder="Kërko me kod, emër ose program" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 36 }} aria-label="Kërko" />
          </div>
        )}
        {certs === null && !err && <Skeleton rows={5} />}
        {certs && certs.length === 0 && (
          <div className="u-empty">
            <FileBadge size={40} aria-hidden style={{ color: "#0b6e4f", marginBottom: 8 }} />
            <b>Ende s'keni lëshuar asnjë certifikatë</b>
            Lëshoni të parën: merr më pak se një minutë dhe del me kod QR.
            <div className="u-row" style={{ marginTop: 14, justifyContent: "center" }}>
              <Link href="/issuer/issue" className="u-btn">Lësho të parën</Link>
              <Link href="/issuer/bulk" className="u-btn ghost">Ngarko një listë CSV</Link>
            </div>
          </div>
        )}
        {certs && certs.length > 0 && shown.length === 0 && (
          <div className="u-empty">
            <b>Asgjë nuk përputhet</b>Provoni një kod tjetër ose pjesë të emrit.
            <div style={{ marginTop: 12 }}><button className="u-btn ghost small" onClick={() => { setQ(""); setFilter("all"); }}>Pastro filtrat</button></div>
          </div>
        )}
        {shown.length > 0 && (
          <table className="u-table stack">
            <thead><tr><th>Kodi</th><th>Mbajtësi</th><th>Programi</th><th>Lëshuar</th><th>Gjendja</th></tr></thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.code} className="u-tr-link" onClick={() => open(c)}>
                  <td data-label="Kodi">
                    <Link className="u-link u-mono" href={`/issuer/certs/${encodeURIComponent(c.code)}`} onClick={(e) => e.stopPropagation()}>{c.code}</Link>
                  </td>
                  <td data-label="Mbajtësi">{c.holderName}</td>
                  <td data-label="Programi">{c.programme}</td>
                  <td data-label="Lëshuar">{c.issuedOn}</td>
                  <td data-label="Gjendja">
                    <CertStatusBadge c={c} />
                    {!c.readBack && <span className="u-badge red" style={{ marginLeft: 4 }}>Pa konfirmim zinxhiri</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
