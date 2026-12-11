"use client";
// T1/T3 (Tringa): public page frame: logo, language switch, footer. No login anywhere under /v.
import Link from "next/link";
import type { ReactNode } from "react";
import { I18nProvider, LangSwitch, useI18n } from "@/lib/i18n";
import "./verdict.css";

function Frame({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="vr-shell">
      <header className="vr-top">
        <div className="vr-top-inner">
          <Link href="/v" className="vr-logo">Ura</Link>
          <span className="vr-tag">{t("app.tagline")}</span>
          <span className="vr-spacer" />
          <LangSwitch />
        </div>
      </header>
      <main className="vr-main">{children}</main>
      <footer className="vr-foot">{t("app.footer")}</footer>
    </div>
  );
}

export function VerifyShell({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <Frame>{children}</Frame>
    </I18nProvider>
  );
}
