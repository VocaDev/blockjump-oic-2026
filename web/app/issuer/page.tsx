"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";
import { CertStatusBadge } from "./_ui/components";
import { errorText } from "./_ui/hooks";

export default function IssuerDashboard() {
  const [certs, setCerts] = useState<CertSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => { api.listCerts().then(setCerts, (e) => setErr(errorText(e))); }, []);

  const shown = useMemo(() => {
    if (!certs) return [];
    const n = q.trim().toLowerCase().replace(/\s+/g, "");
    if (!n) return certs;
    return certs.filter((c) => `${c.code}${c.holderName}${c.programme}`.toLowerCase().replace(/\s+/g, "").includes(n));
  }, [certs, q]);

  const counts = useMemo(() => ({
    all: certs?.length ?? 0,
    active: certs?.filter((c) => c.status === "active").length ?? 0,
    revoked: certs?.filter((c) => c.status === "revoked").length ?? 0,
  }), [certs]);

  return (
    <>
      <div className="u-row" style={{ marginBottom: 16 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 className="u-h1">Certifikatat</h1>
          <p className="u-sub" style={{ margin: 0 }}>
            {certs ? `${counts.all} gjithsej · ${counts.active} aktive · ${counts.revoked} të revokuara` : "Duke i ngarkuar…"}
          </p>
        </div>
        <Link href="/issuer/issue" className="u-btn">+ Lësho certifikatë</Link>
      </div>

      {err && <div className="u-alert err" role="alert">{err}</div>}

      <div className="u-card">
        {certs && certs.length > 0 && (
          <input className="u-input" placeholder="Kërko me kod, emër ose program" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 12 }} aria-label="Kërko" />
        )}
        {certs === null && !err && <p className="u-muted">Duke i ngarkuar…</p>}
        {certs && certs.length === 0 && (
          <div className="u-empty">
            <b>Ende s'keni lëshuar asnjë certifikatë</b>
            Lëshoni të parën: merr më pak se një minutë dhe del me kod QR.
            <div style={{ marginTop: 14 }}><Link href="/issuer/issue" className="u-btn">Lësho të parën</Link></div>
          </div>
        )}
        {certs && certs.length > 0 && shown.length === 0 && (
          <div className="u-empty"><b>Asgjë nuk përputhet</b>Provoni një kod tjetër ose pjesë të emrit.</div>
        )}
        {shown.length > 0 && (
          <table className="u-table stack">
            <thead><tr><th>Kodi</th><th>Mbajtësi</th><th>Programi</th><th>Lëshuar</th><th>Gjendja</th></tr></thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.code}>
                  <td data-label="Kodi"><Link className="u-link u-mono" href={`/issuer/certs/${encodeURIComponent(c.code)}`}>{c.code}</Link></td>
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
