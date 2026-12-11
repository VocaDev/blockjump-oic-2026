"use client";
import { CircleCheck, CirclePause, CircleX } from "lucide-react";
import { AdminOnly } from "../_ui/AdminOnly";
import { CopyButton, IssuerStatusBadge, Skeleton, useStatusLabel, useTitle } from "../_ui/components";
import { PageHeader } from "../_ui/kit";
import { useLang } from "../_ui/lang";
import { useOwnIssuer } from "../_ui/useOwnIssuer";

export default function AccreditationPage() {
  const issuer = useOwnIssuer();
  const { L } = useLang();
  const SL = useStatusLabel();
  useTitle(L("Akreditimi", "Accreditation"));
  const LOOK = {
    accredited: { cls: "ok", icon: CircleCheck, text: L("Certifikatat që lëshoni tani dalin të vlefshme te verifikimi.", "Certificates you issue now show as valid when verified.") },
    suspended: { cls: "warn", icon: CirclePause, text: L("Certifikatat e reja dalin të kuqe te verifikimi. Ato të lëshuara para pezullimit mbeten të vlefshme.", "New certificates show red when verified. Those issued before the suspension stay valid.") },
    withdrawn: { cls: "bad", icon: CircleX, text: L("Akreditimi është tërhequr. Certifikatat e reja dalin të kuqe te verifikimi.", "Accreditation has been withdrawn. New certificates show red when verified.") },
  } as const;
  const look = issuer ? LOOK[issuer.status] : null;
  return (
    <AdminOnly>
      <PageHeader title={L("Akreditimi", "Accreditation")} sub={L("Statusi i institucionit tuaj siç e ka regjistruar akreditori. Çdo ndryshim është version i ri në Registry.", "Your institution's status as the accreditor registered it. Every change is a new version in the Registry.")} />
      {!issuer || !look ? <div className="u-card"><Skeleton rows={4} /></div> : (
        <>
          <div className={`u-hero-status ${look.cls}`} role="status">
            <span className="u-hs-ico" aria-hidden><look.icon size={26} /></span>
            <div><b>{SL[issuer.status]}</b><span className="u-muted">{look.text}</span></div>
          </div>
          <div className="u-card">
            <dl className="u-dl">
              <dt>{L("Institucioni", "Institution")}</dt><dd>{issuer.name}</dd>
              <dt>{L("Statusi", "Status")}</dt><dd><IssuerStatusBadge s={issuer.status} /></dd>
              <dt>ID</dt><dd className="u-mono">{issuer.issuerId}</dd>
              <dt>{L("Versioni", "Version")}</dt><dd>v{issuer.version}</dd>
              <dt>TAR</dt><dd><span className="u-mono">{issuer.tarId}</span><CopyButton text={issuer.tarId} /></dd>
            </dl>
          </div>
        </>
      )}
      <p className="u-muted">{L("Certifikatat e regjistruara kur institucioni ishte i akredituar mbeten të vlefshme edhe nëse statusi ndryshon më vonë.", "Certificates registered while the institution was accredited stay valid even if the status changes later.")}</p>
    </AdminOnly>
  );
}
