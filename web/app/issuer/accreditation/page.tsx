"use client";
import { CircleCheck, CirclePause, CircleX } from "lucide-react";
import { AdminOnly } from "../_ui/AdminOnly";
import { CopyButton, IssuerStatusBadge, Skeleton, useStatusLabel, useTitle } from "../_ui/components";
import { PageHeader } from "../_ui/kit";
import { useLang } from "../_ui/lang";
import { useOwnIssuer } from "../_ui/useOwnIssuer";
import { hasExpired } from "@/lib/certs/dates";
import { isVerified } from "@/lib/issuers/details";

export default function AccreditationPage() {
  const issuer = useOwnIssuer();
  const { L, t } = useLang();
  const SL = useStatusLabel();
  useTitle(t("school.verification"));
  const verified = isVerified(issuer?.status);
  const look = verified ? { cls: "ok", icon: CircleCheck }
    : issuer?.status === "withdrawn" ? { cls: "bad", icon: CircleX } : { cls: "warn", icon: CirclePause };
  return (
    <AdminOnly>
      <PageHeader title={t("school.verification")} sub={t("school.verificationIntro")} />
      {!issuer ? <div className="u-card"><Skeleton rows={4} /></div> : (
        <>
          <div className={`u-hero-status ${look.cls}`} role="status">
            <span className="u-hs-ico" aria-hidden><look.icon size={26} /></span>
            <div><b>{SL[issuer.status]}</b><span className="u-muted">{t(verified ? "school.verifiedHint" : "school.issueBlocked")}</span></div>
          </div>
          <div className="u-card">
            <dl className="u-dl">
              <dt>{L("Institucioni", "Institution")}</dt><dd>{issuer.name}</dd>
              <dt>{t("school.status")}</dt><dd><IssuerStatusBadge s={issuer.status} /></dd>
              <dt>NUI</dt><dd className="u-mono">{issuer.nui ?? "—"}</dd>
              <dt>ID</dt><dd className="u-mono">{issuer.issuerId}</dd>
              <dt>{L("Versioni", "Version")}</dt><dd>v{issuer.version}</dd>
              {issuer.tarId && <><dt>TAR</dt><dd><span className="u-mono">{issuer.tarId}</span><CopyButton text={issuer.tarId} /></dd></>}
            </dl>
            {issuer.accreditation && <p><span className="u-badge grey">{t(hasExpired(issuer.accreditation.validUntil) ? "school.accreditationExpired" : "school.accreditation", issuer.accreditation)}</span></p>}
          </div>
        </>
      )}
      <p className="u-muted">{t("school.earlier")}</p>
    </AdminOnly>
  );
}
