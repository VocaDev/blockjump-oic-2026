"use client";
import type { ReactNode } from "react";
import { Shell } from "../issuer/_ui/components";
import { useMe } from "../issuer/_ui/hooks";
import { MeCtx } from "../issuer/_ui/me-context";
import { Building2 } from "lucide-react";
import { useLang } from "../issuer/_ui/lang";

export default function AccreditorLayout({ children }: { children: ReactNode }) {
  const me = useMe(["accreditor"]);
  const { t } = useLang();
  return (
    <MeCtx.Provider value={me}>
      <Shell me={me} nav={[{ href: "/accreditor", label: t("verifier.schools"), icon: Building2 }]}>{children}</Shell>
    </MeCtx.Provider>
  );
}
