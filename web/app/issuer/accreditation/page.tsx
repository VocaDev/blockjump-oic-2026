"use client";
import { AdminOnly } from "../_ui/AdminOnly";
import { IssuerStatusBadge, Skeleton, useTitle } from "../_ui/components";
import { useOwnIssuer } from "../_ui/useOwnIssuer";

export default function AccreditationPage() {
  const issuer = useOwnIssuer();
  useTitle("Akreditimi");
  return (
    <AdminOnly>
      <h1 className="u-h1">Akreditimi</h1>
      <p className="u-sub">Statusi i institucionit tuaj siç e ka regjistruar akreditori. Çdo ndryshim është version i ri në Regjistër.</p>
      <div className="u-card">
        {!issuer ? <Skeleton rows={4} /> : (
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "max-content 1fr", gap: "8px 14px", fontSize: 14 }}>
            <dt className="u-muted">Institucioni</dt><dd style={{ margin: 0 }}>{issuer.name}</dd>
            <dt className="u-muted">Statusi</dt><dd style={{ margin: 0 }}><IssuerStatusBadge s={issuer.status} /></dd>
            <dt className="u-muted">ID</dt><dd style={{ margin: 0 }} className="u-mono">{issuer.issuerId}</dd>
            <dt className="u-muted">Versioni</dt><dd style={{ margin: 0 }}>v{issuer.version}</dd>
            <dt className="u-muted">TAR</dt><dd style={{ margin: 0 }} className="u-mono">{issuer.tarId}</dd>
          </dl>
        )}
      </div>
      <p className="u-muted">Certifikatat e regjistruara kur institucioni ishte i akredituar mbeten të vlefshme edhe nëse statusi ndryshon më vonë.</p>
    </AdminOnly>
  );
}
