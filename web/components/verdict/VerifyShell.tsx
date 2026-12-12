"use client";
// T1/T3 (Tringa): public page frame. No login anywhere under /v.
// v3: the same public navigation and footer as the landing page, so verifying feels like part of one product.
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n";
import { PublicFooter, PublicNav } from "@/app/_landing/PublicChrome";
import "@/app/issuer/_ui/ui.css";
import "@/app/_landing/landing.css";
import "./verdict.css";

export function VerifyShell({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <div className="vr-shell">
        <div className="vr-backdrop" aria-hidden />
        <PublicNav tone="dark" />
        <main className="vr-main" id="main">{children}</main>
        <PublicFooter />
      </div>
    </I18nProvider>
  );
}
