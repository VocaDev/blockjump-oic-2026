"use client";
// Split-screen frame for the auth pages (sign in, password help). Left: brand atmosphere with an animated stack of
// credentials (decorative, demo labels only). Right: the form, with the language switch always visible.
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, BadgeCheck, Blocks, Fingerprint, History } from "lucide-react";
import { UraMark } from "@/components/brand/Mark";
import { LangToggle, useLang } from "../issuer/_ui/lang";
import "../issuer/_ui/ui.css";
import "./auth.css";
import { APP_NAME } from "@/lib/brand";

export function AuthLayout({ children }: { children: ReactNode }) {
  const { L } = useLang();
  return (
    <div className="a-page">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <section className="a-art" aria-hidden>
        <div className="a-art-bg"><span className="o1" /><span className="o2" /><span className="grid" /></div>
        <Link href="/" className="u-logo dark" tabIndex={-1}><UraMark size={38} />{APP_NAME}</Link>
        <div className="a-stack">
          <div className="a-cred c3"><span className="crest">DB</span><div><small>{L("Certifikatë", "Certificate")}</small><b>Demo College B</b></div><em className="warn">v2</em></div>
          <div className="a-cred c2"><span className="crest">DA</span><div><small>{L("Certifikatë", "Certificate")}</small><b>Web Development</b></div><em>v1</em></div>
          <div className="a-cred c1">
            <div className="a-cred-top"><span className="crest">DA</span><div><small>{L("Institucioni lëshues", "Issuing institution")}</small><b>Demo College A</b></div><span className="ok"><BadgeCheck size={13} />{L("E vlefshme", "Valid")}</span></div>
            <div className="a-cred-title">{L("Certifikatë", "Certificate")}</div>
            <div className="a-cred-name">Arta K.</div>
            <div className="a-cred-line"><span className="u-mono">URA-7K2M-9QXD</span><span className="seal"><BadgeCheck size={16} /></span></div>
            <span className="a-beam" />
          </div>
        </div>
        <div className="a-copy">
          <h2>{L("Diploma që flasin vetë për vërtetësinë e tyre.", "Diplomas that speak for their own authenticity.")}</h2>
          <p>{L("Institucionet lëshojnë, akreditori mbikëqyr, punëdhënësi verifikon. Çdo version regjistrohet në Compellio Registry dhe lexohet përsëri nga zinxhiri.", "Institutions issue, the accreditor oversees, the employer verifies. Every version is registered on the Compellio Registry and read back from the chain.")}</p>
          <ul>
            <li><Fingerprint size={16} />{L("Gjurmë kriptografike për çdo version", "A cryptographic fingerprint for every version")}</li>
            <li><Blocks size={16} />{L("E lexuar përsëri nga zinxhiri para suksesit", "Read back from the chain before success")}</li>
            <li><History size={16} />{L("Revokime publike, asnjë fshirje", "Public revocations, no deletions")}</li>
          </ul>
        </div>
        <span className="a-tag">{L("Ilustrim me të dhëna demo", "Illustration, demo data")}</span>
      </section>
      <section className="a-side">
        <header className="a-top">
          <Link href="/" className="a-back"><ArrowLeft size={15} aria-hidden />{L("Faqja kryesore", "Home")}</Link>
          <Link href="/" className="u-logo a-mlogo"><UraMark size={30} />{APP_NAME}</Link>
          <LangToggle />
        </header>
        <main className="a-main" id="main">{children}</main>
        <footer className="a-foot">© 2026 {APP_NAME} · {L("Të dhënat në demo janë sintetike.", "Demo data is synthetic.")}</footer>
      </section>
    </div>
  );
}
