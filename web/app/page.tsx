// Landing page. Public, no login. The hero card is a labelled illustration of a verify result:
// it carries no hashes, TAR ids or block numbers, so nothing on this page pretends to be chain data.
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Building2, FileCheck2, Fingerprint, History, Landmark, LogIn, QrCode, ScanLine, ShieldCheck } from "lucide-react";
import { Logo } from "./issuer/_ui/components";
import "./issuer/_ui/ui.css";

export const metadata: Metadata = { title: "Ura · Certifikata që kushdo i verifikon" };

const FEATURES = [
  { icon: Fingerprint, title: "E pandryshueshme", text: "Çdo version i certifikatës regjistrohet si TAR në Compellio Registry. Gjurma e tij ruhet në zinxhir, ndaj një ndryshim i fshehtë del menjëherë." },
  { icon: QrCode, title: "Një skanim, falas", text: "Punëdhënësi skanon kodin QR dhe sheh përgjigjen. Pa llogari, pa telefonata, pa pritje." },
  { icon: Landmark, title: "Akreditimi në atë ditë", text: "Verifikimi kontrollon edhe nëse institucioni ishte i akredituar në ditën kur u lëshua certifikata." },
  { icon: History, title: "Histori e plotë", text: "Revokimet dhe korrigjimet janë versione të reja me arsye, jo fshirje. Asgjë nuk zhduket pa gjurmë." },
  { icon: Building2, title: "Për institucionet", text: "Lëshoni një nga një ose me CSV. PDF me QR del gati për t'u printuar." },
  { icon: ShieldCheck, title: "Verifikim në shfletues", text: "Bajtët e çdo versioni rillogariten te vizitori dhe krahasohen me zinxhirin. Serveri ynë nuk është burim besimi." },
];

export default function Home() {
  return (
    <div className="u-land">
      <a href="#main" className="u-skip">Kalo te përmbajtja</a>
      <header className="u-land-nav">
        <Logo />
        <span className="u-spacer" />
        <a className="u-navlink hide-sm" href="#si-funksionon">Si funksionon</a>
        <a className="u-navlink" href="/v">Verifiko</a>
        <Link className="u-btn small outline-dark" href="/login"><LogIn size={15} aria-hidden /> Hyr</Link>
      </header>

      <main id="main">
        <section className="u-hero">
          <div className="u-hero-in">
            <div>
              <span className="u-pill"><BadgeCheck size={14} aria-hidden /> Ndërtuar mbi Compellio Registry</span>
              <h1>Certifikata që <em>kushdo i verifikon</em> me një skanim.</h1>
              <p className="lead">Ura u jep institucioneve një mënyrë për të lëshuar certifikata që nuk falsifikohen dhe punëdhënësve një kontroll të menjëhershëm, në Kosovë dhe jashtë saj.</p>
              <div className="u-row">
                <a className="u-btn lg light" href="/v"><ScanLine size={18} aria-hidden /> Verifiko një certifikatë</a>
                <Link className="u-btn lg outline-dark" href="/login">Hyr si institucion <ArrowRight size={17} aria-hidden /></Link>
              </div>
            </div>
            <figure className="u-hero-card" style={{ margin: 0 }} aria-label="Ilustrim i rezultatit të verifikimit">
              <div className="u-hc-top">
                <span className="u-hc-ok"><FileCheck2 size={20} aria-hidden /></span>
                <div><b>Certifikata është e vlefshme</b><div className="u-muted" style={{ color: "#94a3b8" }}>Pamje e rezultatit</div></div>
              </div>
              <div className="u-hc-row"><span>Bajtët e versionit</span><span>përputhen me zinxhirin</span></div>
              <div className="u-hc-row"><span>Institucioni</span><span>i akredituar në ditën e lëshimit</span></div>
              <div className="u-hc-row"><span>Gjendja</span><span>aktive, pa revokim</span></div>
              <div className="u-hc-row"><span>Kontrolli</span><span>në shfletuesin tuaj</span></div>
              <figcaption className="u-hc-note">Ilustrim. Rezultati i vërtetë vjen nga Registry dhe zinxhiri te faqja e verifikimit.</figcaption>
            </figure>
          </div>
        </section>

        <section className="u-section" aria-labelledby="f-title">
          <h2 id="f-title">Besim që nuk varet nga ne</h2>
          <p>Prova nuk është një fjalë e serverit tonë: është në zinxhir dhe kushdo mund ta kontrollojë vetë.</p>
          <div className="u-features">
            {FEATURES.map((f) => (
              <article key={f.title} className="u-feature">
                <span className="u-f-ico" aria-hidden><f.icon size={20} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="u-section" id="si-funksionon" aria-labelledby="h-title" style={{ paddingTop: 0 }}>
          <h2 id="h-title">Si funksionon</h2>
          <p>Tre hapa, nga lëshimi te kontrolli.</p>
          <ol className="u-flow" style={{ padding: 0, margin: 0 }}>
            <li><b>Institucioni lëshon</b><span>Plotëson të dhënat ose ngarkon CSV. Ura e regjistron në Registry dhe e lexon përsëri nga zinxhiri.</span></li>
            <li><b>Mbajtësi merr PDF me QR</b><span>Kodi QR çon te faqja publike e verifikimit të asaj certifikate.</span></li>
            <li><b>Punëdhënësi skanon</b><span>Shfletuesi rillogarit gjurmën dhe e krahason me zinxhirin. Përgjigja: e vlefshme, e ndryshuar, e revokuar ose e falsifikuar.</span></li>
          </ol>
        </section>

        <section className="u-cta" aria-labelledby="cta-title">
          <div className="u-cta-in">
            <h2 id="cta-title">Keni një certifikatë në dorë?</h2>
            <p>Verifikoni tani. Nuk duhet llogari.</p>
            <div className="u-row">
              <a className="u-btn lg light" href="/v"><ScanLine size={18} aria-hidden /> Verifiko</a>
              <Link className="u-btn lg outline-dark" href="/login">Hyr</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="u-foot">
        <div className="u-foot-in">
          <span>Ura · BlockJump Open Innovation Challenges 2026</span>
          <span className="u-spacer" style={{ flex: 1 }} />
          <span>Të dhënat në demo janë sintetike.</span>
        </div>
      </footer>
    </div>
  );
}
