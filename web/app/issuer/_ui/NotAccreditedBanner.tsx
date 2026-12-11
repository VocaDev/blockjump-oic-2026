"use client";
import type { IssuerSummary } from "@/lib/api/types";
import { ISSUER_STATUS_LABEL } from "./components";

export function NotAccreditedBanner({ issuer }: { issuer: IssuerSummary | null }) {
  if (!issuer || issuer.status === "accredited") return null;
  return (
    <div className="u-alert warn" role="status">
      <strong>Kujdes: institucioni juaj tani është "{ISSUER_STATUS_LABEL[issuer.status]}".</strong> Mund të lëshoni certifikata,
      por kushdo që i verifikon do të shohë të kuqe: "institucioni nuk ishte i akredituar në ditën e regjistrimit".
    </div>
  );
}
