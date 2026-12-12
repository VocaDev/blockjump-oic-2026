"use client";
// Branded 404, same frame as the sign-in pages.
import Link from "next/link";
import { Home, ScanLine, SearchX } from "lucide-react";
import { useTitle } from "./issuer/_ui/components";
import { useLang } from "./issuer/_ui/lang";
import { AuthLayout } from "./(auth)/AuthLayout";

export default function NotFound() {
  const { L } = useLang();
  useTitle(L("Faqja nuk u gjet", "Page not found"));
  return (
    <AuthLayout>
      <div className="a-card">
        <span className="u-eyebrow"><SearchX size={12} aria-hidden />404</span>
        <h1>{L("Kjo faqe nuk ekziston", "This page does not exist")}</h1>
        <p className="a-lead">{L("Lidhja mund të jetë shkruar gabim ose faqja është hequr. Një certifikatë mund të verifikohet me kodin e saj, pa llogari.", "The link may be mistyped or the page removed. A certificate can be checked with its code, no account needed.")}</p>
        <div className="u-row">
          <Link className="u-btn primary lg" href="/"><Home size={17} aria-hidden />{L("Faqja kryesore", "Home")}</Link>
          <Link className="u-btn ghost lg" href="/v"><ScanLine size={17} aria-hidden />{L("Verifiko një certifikatë", "Verify a certificate")}</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
