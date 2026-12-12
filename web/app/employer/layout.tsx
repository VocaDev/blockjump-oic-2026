"use client";
// T6 (Tringa): employer area (role verifier). The single check (/v) never needs this login.
// v3: same app shell as the issuer and accreditor dashboards (sidebar, top bar, account menu, language switch).
import { History, ListChecks, ScrollText } from "lucide-react";
import type { ReactNode } from "react";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { Shell } from "../issuer/_ui/components";
import { useMe } from "../issuer/_ui/hooks";
import { MeCtx } from "../issuer/_ui/me-context";
import "@/components/verdict/verdict.css";

function Frame({ children }: { children: ReactNode }) {
  const me = useMe(["verifier"]);
  const { t } = useI18n();
  const nav = [
    { href: "/employer", label: t("emp.nav.check"), icon: ListChecks },
    { href: "/employer/history", label: t("emp.nav.history"), icon: History },
    { href: "/employer/audit", label: t("emp.nav.audit"), icon: ScrollText },
  ];
  return (
    <MeCtx.Provider value={me}>
      <Shell me={me} nav={nav}>{children}</Shell>
    </MeCtx.Provider>
  );
}

export default function EmployerLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <Frame>{children}</Frame>
    </I18nProvider>
  );
}
