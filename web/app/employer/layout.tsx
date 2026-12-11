"use client";
// T6 (Tringa): employer area (role verifier). The single check (/v) never needs this login.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/lib/api/client";
import { I18nProvider, LangSwitch, useI18n } from "@/lib/i18n";
import { useMe } from "../issuer/_ui/hooks";
import "@/components/verdict/verdict.css";

function Frame({ children }: { children: ReactNode }) {
  const me = useMe(["verifier"]);
  const { t } = useI18n();
  const path = usePathname();
  const router = useRouter();
  const nav = [
    { href: "/employer", label: t("emp.nav.check") },
    { href: "/employer/history", label: t("emp.nav.history") },
    { href: "/employer/audit", label: t("emp.nav.audit") },
  ];
  const on = (href: string) => (href === "/employer" ? path === href : path.startsWith(href));
  return (
    <div className="vr-shell vr-wide">
      <header className="vr-top">
        <div className="vr-top-inner">
          <Link href="/employer" className="vr-logo">Ura</Link>
          {me && <span className="vr-tag">{me.orgName}</span>}
          <span className="vr-spacer" />
          {me && <span className="vr-who">{me.email}</span>}
          <LangSwitch />
          {me && (
            <button
              className="vr-btn ghost small"
              onClick={async () => {
                await api.logout().catch(() => undefined);
                router.replace("/login");
              }}
            >
              {t("emp.logout")}
            </button>
          )}
        </div>
      </header>
      {me && (
        <nav className="vr-nav" aria-label={t("emp.title")}>
          <div className="vr-nav-inner">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={on(n.href) ? "on" : ""}>{n.label}</Link>
            ))}
          </div>
        </nav>
      )}
      <main className="vr-main">{me ? children : <p className="vr-hint">{t("emp.loading")}</p>}</main>
    </div>
  );
}

export default function EmployerLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <Frame>{children}</Frame>
    </I18nProvider>
  );
}
