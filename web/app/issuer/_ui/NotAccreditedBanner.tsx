"use client";
import type { IssuerSummary } from "@/lib/api/types";
import { isVerified } from "@/lib/issuers/details";
import { useLang } from "./lang";

export function NotAccreditedBanner({ issuer }: { issuer: IssuerSummary | null }) {
  const { t } = useLang();
  if (!issuer || isVerified(issuer.status)) return null;
  return (
    <div className="u-alert warn" role="status">
      <strong>{t(issuer.status === "suspended" ? "school.suspendedNow" : "school.notVerified")}</strong>{" "}
      {t("school.issueBlocked")}
    </div>
  );
}
