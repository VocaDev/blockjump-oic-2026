"use client";
import { CircleCheck, CirclePause, CircleX } from "lucide-react";
import { AdminOnly } from "../_ui/AdminOnly";
import { CopyButton, IssuerStatusBadge, ISSUER_STATUS_LABEL, Skeleton, useTitle } from "../_ui/components";
import { PageHeader } from "../_ui/kit";
import { useOwnIssuer } from "../_ui/useOwnIssuer";

const LOOK = {
  accredited: { cls: "ok", icon: CircleCheck, text: "Certifikatat që lëshoni tani dalin të vlefshme te verifikimi." },
  suspended: { cls: "warn", icon: CirclePause, text: "Certifikatat e reja dalin të kuqe te verifikimi. Ato të lëshuara para pezullimit mbeten të vlefshme." },
  withdrawn: { cls: "bad", icon: CircleX, text: "Akreditimi është tërhequr. Certifikatat e reja dalin të kuqe te verifikimi." },
} as const;

export default function AccreditationPage() {
  const issuer = useOwnIssuer();
  useTitle("Akreditimi");
  const look = issuer ? LOOK[issuer.status] : null;
  return (
    <AdminOnly>
      <PageHeader eyebrow={issuer?.name} title="Akreditimi" sub="Statusi i institucionit tuaj siç e ka regjistruar akreditori. Çdo ndryshim është version i ri në Registry." />
      {!issuer || !look ? <div className="u-card"><Skeleton rows={4} /></div> : (
        <>
          <div className={`u-hero-status ${look.cls}`} role="status">
            <span className="u-hs-ico" aria-hidden><look.icon size={26} /></span>
            <div><b>{ISSUER_STATUS_LABEL[issuer.status]}</b><span className="u-muted">{look.text}</span></div>
          </div>
          <div className="u-card">
            <dl className="u-dl">
              <dt>Institucioni</dt><dd>{issuer.name}</dd>
              <dt>Statusi</dt><dd><IssuerStatusBadge s={issuer.status} /></dd>
              <dt>ID</dt><dd className="u-mono">{issuer.issuerId}</dd>
              <dt>Versioni</dt><dd>v{issuer.version}</dd>
              <dt>TAR</dt><dd><span className="u-mono">{issuer.tarId}</span><CopyButton text={issuer.tarId} /></dd>
            </dl>
          </div>
        </>
      )}
      <p className="u-muted">Certifikatat e regjistruara kur institucioni ishte i akredituar mbeten të vlefshme edhe nëse statusi ndryshon më vonë.</p>
    </AdminOnly>
  );
}
