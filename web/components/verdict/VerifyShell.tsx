"use client";
// T1/T3 (Tringa): public page frame: logo, language switch, footer. No login anywhere under /v.
import type { ReactNode } from "react";
import { I18nProvider, LangSwitch, useI18n } from "@/lib/i18n";
import { Footer, Logo } from "./Brand";
import { fontVars } from "./fonts";
import "./verdict.css";

function Frame({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className={`vr-shell ${fontVars}`}>
      <header className="vr-top">
        <div className="vr-top-inner">
          <Logo href="/v" />
          <span className="vr-tag">{t("app.tagline")}</span>
          <span className="vr-spacer" />
          <LangSwitch />
        </div>
      </header>
      <main className="vr-main" id="main">{children}</main>
      <Footer text={t("app.footer")} />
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
