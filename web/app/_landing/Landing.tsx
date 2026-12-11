"use client";
// The hero's main action is a real one: type a certificate code and open its public check (/v/<code>).
// The specimen on the right is a labelled example of the document, not chain data: no hashes, TAR ids or blocks.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LogIn, ScanLine } from "lucide-react";
import { Logo } from "../issuer/_ui/components";
import { LangToggle, useLang } from "../issuer/_ui/lang";
import { InstallButton } from "../_pwa/InstallButton";
import "../issuer/_ui/ui.css";

export function Landing() {
  const { L } = useLang();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");

  function check(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/\s+/g, "-");
    if (!c) { setErr(L("Shkruani kodin që është në certifikatë.", "Enter the code printed on the certificate.")); return; }
    router.push(`/v/${encodeURIComponent(c)}`);
  }

  return (
    <div className="u-land">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <div className="u-land-navwrap">
        <header className="u-land-nav">
          <Logo />
          <span className="u-spacer" />
          <a className="u-navlink hide-sm" href="#si-funksionon">{L("Si funksionon", "How it works")}</a>
          <InstallButton />
          <LangToggle />
          <Link className="u-btn ghost small" href="/login"><LogIn size={15} aria-hidden /> {L("Hyr", "Sign in")}</Link>
        </header>
      </div>

      <main id="main">
        <section className="u-hero" aria-labelledby="hero-title">
          <div className="u-hero-in">
            <div>
              <h1 id="hero-title">{L("Kontrolloni një certifikatë në pak sekonda.", "Check a certificate in seconds.")}</h1>
              <p className="lead">{L(
                "Shkruani kodin nga certifikata ose skanoni QR-në. Shihni nëse është e vlefshme, kush e lëshoi dhe nëse ishte i akredituar atë ditë.",
                "Type the code from the certificate or scan its QR. See whether it is valid, who issued it, and whether they were accredited that day.",
              )}</p>
              <form className="u-check" onSubmit={check} noValidate>
                <label htmlFor="code" className="u-sr">{L("Kodi i certifikatës", "Certificate code")}</label>
                <input id="code" className="u-input" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder={L("p.sh. URA-7K2M-9QXD", "e.g. URA-7K2M-9QXD")} autoComplete="off" spellCheck={false} aria-invalid={err ? true : undefined} aria-describedby="code-hint" />
                <button className="u-btn lg" type="submit">{L("Kontrollo", "Check")}</button>
              </form>
              <p className="u-check-hint" id="code-hint" role={err ? "alert" : undefined} style={err ? { color: "var(--err)" } : undefined}>
                {err || L("Falas, pa llogari. Kontrolli bëhet në shfletuesin tuaj kundrejt zinxhirit.", "Free, no account. The check runs in your browser against the chain.")}
              </p>
              <p style={{ marginTop: 20 }}>
                <a className="u-link" href="/v"><ScanLine size={15} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Skanoni një kod QR", "Scan a QR code")}</a>
              </p>
            </div>

            <figure style={{ margin: 0 }}>
              <div className="u-specimen" role="img" aria-label={L("Shembull i një certifikate të lëshuar me Ura", "Example of a certificate issued with Ura")}>
                <div className="u-specimen-org"><span>Demo College A</span><span className="u-num">2026-12-12</span></div>
                <h3>{L("Certifikatë", "Certificate")}</h3>
                <span className="u-muted">{L("i/e jepet", "awarded to")}</span>
                <div className="u-seal" aria-hidden>{L("REGJISTRUAR", "REGISTERED")}<br />Ura</div>
                <dl className="u-dl">
                  <dt>{L("Mbajtësi", "Holder")}</dt><dd>Arta K.</dd>
                  <dt>{L("Programi", "Programme")}</dt><dd>Nursing Assistant (Level 4)</dd>
                  <dt>{L("Nota", "Grade")}</dt><dd>9</dd>
                </dl>
                <div className="u-specimen-foot">
                  <span className="u-serial">URA-7K2M-9QXD</span>
                  <span className="u-badge green">{L("E vlefshme", "Valid")}</span>
                </div>
              </div>
              <figcaption className="u-specimen-cap">{L("Shembull me të dhëna demo.", "Example with demo data.")}</figcaption>
            </figure>
          </div>
        </section>

        <div className="u-band">
          <section className="u-section" aria-labelledby="roles-title">
            <h2 id="roles-title">{L("Tre role, një regjistër", "Three roles, one register")}</h2>
            <p>{L("Çdo veprim shkruhet si version i ri në Compellio Registry. Asgjë nuk fshihet pa lënë gjurmë.", "Every action is written as a new version on the Compellio Registry. Nothing disappears without a trace.")}</p>
            <div className="u-roles">
              <article>
                <h3>{L("Institucioni", "Institution")}</h3>
                <p>{L("Lëshon certifikata me kod QR, një nga një ose me CSV.", "Issues certificates with a QR code, one by one or by CSV.")}</p>
                <ul>
                  <li>{L("PDF gati për printim", "Print-ready PDF")}</li>
                  <li>{L("Revokim dhe korrigjim me arsye publike", "Revoke or correct, with a public reason")}</li>
                </ul>
              </article>
              <article>
                <h3>{L("Punëdhënësi", "Employer")}</h3>
                <p>{L("Kontrollon një certifikatë falas, ose një listë të tërë me CSV.", "Checks one certificate for free, or a whole list by CSV.")}</p>
                <ul>
                  <li>{L("Përgjigje: e vlefshme, e ndryshuar, e revokuar, e falsifikuar", "Answer: valid, changed, revoked, forged")}</li>
                  <li>{L("Pa thirrje telefonike te kolegji", "No phone calls to the college")}</li>
                </ul>
              </article>
              <article>
                <h3>{L("Akreditori", "Accreditor")}</h3>
                <p>{L("Akrediton, pezullon ose tërheq akreditimin e institucioneve.", "Accredits, suspends or withdraws institutions.")}</p>
                <ul>
                  <li>{L("Certifikatat ruajnë statusin e ditës kur u lëshuan", "Certificates keep the status of the day they were issued")}</li>
                </ul>
              </article>
            </div>
          </section>
        </div>

        <section className="u-section" id="si-funksionon" aria-labelledby="how-title">
          <h2 id="how-title">{L("Si funksionon", "How it works")}</h2>
          <p>{L("Nga lëshimi te kontrolli.", "From issuing to checking.")}</p>
          <ol className="u-flow">
            <li><b>{L("Institucioni lëshon", "The institution issues")}</b><span>{L("Ura e regjistron certifikatën në Registry dhe e lexon përsëri nga zinxhiri para se ta quajë të suksesshme.", "Ura registers the certificate on the Registry and reads it back from the chain before calling it a success.")}</span></li>
            <li><b>{L("Mbajtësi merr PDF-në", "The holder gets the PDF")}</b><span>{L("Kodi QR në PDF çon te faqja publike e kontrollit për atë certifikatë.", "The QR code on the PDF leads to that certificate's public check page.")}</span></li>
            <li><b>{L("Kushdo e kontrollon", "Anyone checks it")}</b><span>{L("Shfletuesi rillogarit gjurmën e çdo versioni dhe e krahason me zinxhirin. Serveri ynë nuk është burim besimi.", "The browser recomputes each version's fingerprint and compares it with the chain. Our server is not the source of trust.")}</span></li>
          </ol>
        </section>
      </main>

      <footer className="u-foot">
        <div className="u-foot-in">
          <span>Ura, BlockJump Open Innovation Challenges 2026</span>
          <span className="u-spacer" />
          <span>{L("Të dhënat në demo janë sintetike.", "Demo data is synthetic.")}</span>
        </div>
      </footer>
    </div>
  );
}
