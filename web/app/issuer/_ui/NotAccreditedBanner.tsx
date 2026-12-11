"use client";
import type { IssuerSummary } from "@/lib/api/types";
import { useStatusLabel } from "./components";
import { useLang } from "./lang";

export function NotAccreditedBanner({ issuer }: { issuer: IssuerSummary | null }) {
  const { L } = useLang();
  const label = useStatusLabel();
  if (!issuer || issuer.status === "accredited") return null;
  return (
    <div className="u-alert warn" role="status">
      <strong>{L(`Kujdes: institucioni juaj tani është "${label[issuer.status]}".`, `Note: your institution is now "${label[issuer.status]}".`)}</strong>{" "}
      {L("Mund të lëshoni certifikata, por kushdo që i verifikon do të shohë të kuqe: \"institucioni nuk ishte i akredituar në ditën e regjistrimit\".",
         "You can still issue certificates, but anyone who verifies them will see red: \"the institution was not accredited on the day of registration\".")}
    </div>
  );
}
