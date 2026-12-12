"use client";
// Public landing page (v3 "Midnight Registry"). Every action on it is real: the code field opens /v/<code>,
// the demo runs the real verdict engine on the bundled demo samples, sign-in goes to /login.
// No invented statistics, partners or chain data: illustrations are labelled as such.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowRight, BadgeCheck, Blocks, Building2, CalendarCheck, Download, EyeOff, FileSpreadsheet, FileText, Fingerprint,
  GitBranch, Globe2, History, Landmark, Link2, Lock, QrCode, ScanLine, Search, ShieldCheck, Smartphone, Sparkles, Users,
} from "lucide-react";
import { useLang } from "../issuer/_ui/lang";
import { HeroVisual } from "./HeroVisual";
import { VerifyDemo } from "./VerifyDemo";
import { PublicFooter, PublicNav, useReveal } from "./PublicChrome";
import "../issuer/_ui/ui.css";
import "./landing.css";
import { APP_NAME } from "@/lib/brand";

export function Landing() {
  const { L } = useLang();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  useReveal();

  function check(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/\s+/g, "-");
    if (!c) { setErr(L("Shkruani kodin që është në certifikatë.", "Enter the code printed on the certificate.")); return; }
    router.push(`/v/${encodeURIComponent(c)}`);
  }

  return (
    <div className="p-page">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <PublicNav />

      <main id="main">
        {/* 1 · HERO */}
        <section className="h-hero" aria-labelledby="hero-title">
          <div className="h-bg" aria-hidden><span className="g1" /><span className="g2" /><span className="grid" /></div>
          <div className="h-in">
            <div className="h-copy">
              <span className="h-pill"><span className="dot" />{L("Ndërtuar mbi Compellio Registry", "Built on the Compellio Registry")}<ArrowRight size={13} aria-hidden /></span>
              <h1 id="hero-title">
                {L("Çdo diplomë,", "Every diploma,")}<br />
                <span className="h-grad">{L("e vërtetë në një skanim.", "proven in one scan.")}</span>
              </h1>
              <p className="h-lead">{L(
                "Institucionet lëshojnë diploma dixhitale me kod QR. Kushdo, kudo, e verifikon në pak sekonda: nëse është e vlefshme, kush e lëshoi dhe nëse ishte i akredituar atë ditë.",
                "Institutions issue digital diplomas with a QR code. Anyone, anywhere, verifies them in seconds: whether it is valid, who issued it, and whether they were accredited that day.",
              )}</p>
              <form className="h-check" onSubmit={check} noValidate>
                <label htmlFor="code" className="u-sr">{L("Kodi i certifikatës", "Certificate code")}</label>
                <div className="h-field">
                  <Search size={18} aria-hidden />
                  <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder={L("Shkruani kodin, p.sh. URA-7K2M-9QXD", "Enter the code, e.g. URA-7K2M-9QXD")} autoComplete="off" spellCheck={false} aria-invalid={err ? true : undefined} aria-describedby="code-hint" />
                </div>
                <button className="u-btn cyan lg" type="submit">{L("Verifiko", "Verify")}<ArrowRight size={17} className="arrow" aria-hidden /></button>
              </form>
              <p className={`h-hint ${err ? "err" : ""}`} id="code-hint" role={err ? "alert" : undefined}>
                {err || <>{L("Falas dhe pa llogari.", "Free, no account.")} <a href="/v"><ScanLine size={14} aria-hidden />{L("Ose skanoni kodin QR", "Or scan the QR code")}</a></>}
              </p>
              <ul className="h-trust">
                <li><Fingerprint size={15} aria-hidden />{L("Kontrolli bëhet në shfletuesin tuaj", "The check runs in your browser")}</li>
                <li><Blocks size={15} aria-hidden />{L("Krahasohet me zinxhirin publik", "Compared with the public chain")}</li>
                <li><EyeOff size={15} aria-hidden />{L("Emri i mbajtësit nuk publikohet", "The holder's name is never published")}</li>
              </ul>
            </div>
            <HeroVisual />
          </div>
          <a className="h-scroll" href="#demo" aria-label={L("Shko te demonstrimi", "Go to the demo")}><span /></a>
        </section>

        {/* 2 · INTERACTIVE DEMO */}
        <section className="p-sec light" id="demo" aria-labelledby="demo-title">
          <div className="p-in">
            <div className="p-head center" data-reveal>
              <span className="u-eyebrow"><Sparkles size={13} aria-hidden />{L("Provojeni tani", "Try it now")}</span>
              <h2 id="demo-title">{L("Katër përgjigje të qarta. Asnjë hamendje.", "Four clear answers. No guesswork.")}</h2>
              <p>{L("Zgjidhni një shembull dhe shihni çfarë sheh një punëdhënës kur skanon një certifikatë: e vlefshme, e ndryshuar, e revokuar ose e falsifikuar.", "Pick a sample and see what an employer sees when they scan a certificate: valid, changed, revoked or forged.")}</p>
            </div>
            <div data-reveal><VerifyDemo /></div>
          </div>
        </section>

        {/* 3 · HOW IT WORKS */}
        <section className="p-sec tint" id="si-funksionon" aria-labelledby="how-title">
          <div className="p-in">
            <div className="p-head" data-reveal>
              <span className="u-eyebrow">{L("Si funksionon", "How it works")}</span>
              <h2 id="how-title">{L("Nga salla e diplomimit te tavolina e punëdhënësit, në tre hapa.", "From the graduation hall to the employer's desk, in three steps.")}</h2>
            </div>
            <ol className="w-steps">
              <li data-reveal>
                <span className="w-n">01</span>
                <span className="w-ic"><Building2 size={22} aria-hidden /></span>
                <h3>{L("Institucioni lëshon", "The institution issues")}</h3>
                <p>{L("Një nga një ose me CSV. Ura e regjistron certifikatën në Compellio Registry dhe e lexon përsëri nga zinxhiri para se ta quajë të suksesshme.", "One by one or by CSV. Ura registers the certificate on the Compellio Registry and reads it back from the chain before calling it a success.")}</p>
              </li>
              <li data-reveal>
                <span className="w-n">02</span>
                <span className="w-ic"><FileText size={22} aria-hidden /></span>
                <h3>{L("Studenti merr PDF-në", "The graduate gets the PDF")}</h3>
                <p>{L("Një PDF gati për printim me kod QR unik. E njëjta diplomë punon në letër, në email ose në LinkedIn.", "A print-ready PDF with a unique QR code. The same diploma works on paper, by email or on LinkedIn.")}</p>
              </li>
              <li data-reveal>
                <span className="w-n">03</span>
                <span className="w-ic"><ScanLine size={22} aria-hidden /></span>
                <h3>{L("Kushdo e verifikon", "Anyone verifies it")}</h3>
                <p>{L("Skanimi hap faqen publike. Shfletuesi rillogarit gjurmën e çdo versioni dhe e krahason me zinxhirin. Pa telefonata, pa pritje.", "The scan opens the public page. The browser recomputes each version's fingerprint and compares it with the chain. No calls, no waiting.")}</p>
              </li>
            </ol>
          </div>
        </section>

        {/* 4 · SECURITY */}
        <section className="p-sec dark" id="siguria" aria-labelledby="sec-title">
          <div className="p-glow" aria-hidden />
          <div className="p-in">
            <div className="p-head" data-reveal>
              <span className="u-eyebrow cyan"><ShieldCheck size={13} aria-hidden />{L("Siguria dhe autenticiteti", "Security and authenticity")}</span>
              <h2 id="sec-title">{L("Besimi nuk vjen nga serveri ynë. Vjen nga matematika.", "Trust does not come from our server. It comes from mathematics.")}</h2>
              <p>{L("Çdo certifikatë ka një gjurmë kriptografike (SHA-256) të shkruar në zinxhir. Nëse ndryshon edhe një shkronjë, gjurma nuk përputhet më, dhe kushdo e sheh.", "Every certificate has a cryptographic fingerprint (SHA-256) written on the chain. Change a single letter and the fingerprint no longer matches, and anyone can see it.")}</p>
            </div>
            <div className="s-bento">
              <article className="s-card wide" data-reveal>
                <div className="s-chain" aria-hidden>
                  <div className="blk ok"><small>v1</small><b>{L("Lëshuar", "Issued")}</b><span><Check />SHA-256</span></div>
                  <i />
                  <div className="blk warn"><small>v2</small><b>{L("Korrigjuar", "Corrected")}</b><span><Check />SHA-256</span></div>
                  <i />
                  <div className="blk bad"><small>v3</small><b>{L("Revokuar", "Revoked")}</b><span><Check />SHA-256</span></div>
                </div>
                <h3><History size={18} aria-hidden />{L("Historia nuk fshihet kurrë", "History is never erased")}</h3>
                <p>{L("Korrigjimet dhe revokimet janë versione të reja me arsye publike, jo fshirje. Verifikuesi sheh çdo version dhe kur u regjistrua.", "Corrections and revocations are new versions with a public reason, not deletions. The verifier sees every version and when it was recorded.")}</p>
                <span className="s-tag">{L("Ilustrim", "Illustration")}</span>
              </article>
              <article className="s-card" data-reveal>
                <span className="s-ic"><Fingerprint size={20} aria-hidden /></span>
                <h3>{L("Verifikim në pajisjen tuaj", "Verified on your device")}</h3>
                <p>{L("Shfletuesi e lexon zinxhirin vetë. Ura nuk është burim besimi; edhe një server i komprometuar nuk mund ta kalojë një falsifikim.", "Your browser reads the chain itself. Ura is not the source of trust; even a compromised server cannot pass a forgery.")}</p>
              </article>
              <article className="s-card" data-reveal>
                <span className="s-ic"><CalendarCheck size={20} aria-hidden /></span>
                <h3>{L("Akreditimi i asaj dite", "Accreditation on that day")}</h3>
                <p>{L("Çdo certifikatë kontrollohet kundrejt statusit të institucionit në ditën e regjistrimit, jo vetëm sot.", "Every certificate is checked against the institution's status on the day it was recorded, not just today.")}</p>
              </article>
              <article className="s-card" data-reveal>
                <span className="s-ic"><Lock size={20} aria-hidden /></span>
                <h3>{L("Privatësia e mbajtësit", "Holder privacy")}</h3>
                <p>{L("Emri, data e lindjes dhe nota nuk dalin në regjistrin publik. Aty është vetëm një hash me kripë.", "Name, date of birth and grade never appear in the public record. Only a salted hash does.")}</p>
              </article>
              <article className="s-card" data-reveal>
                <span className="s-ic"><Download size={20} aria-hidden /></span>
                <h3>{L("Prova që merrni me vete", "Proof you can take with you")}</h3>
                <p>{L("Shkarkoni paketën e provës (.json) dhe verifikojeni sërish kundrejt zinxhirit, kudo dhe kurdo.", "Download the evidence bundle (.json) and re-verify it against the chain, anywhere, any time.")}</p>
              </article>
            </div>
          </div>
        </section>

        {/* 5 · INSTITUTIONS */}
        <section className="p-sec light" id="institucionet" aria-labelledby="inst-title">
          <div className="p-in i-grid">
            <div data-reveal>
              <span className="u-eyebrow"><Landmark size={13} aria-hidden />{L("Për universitetet dhe institucionet", "For universities and institutions")}</span>
              <h2 id="inst-title" className="p-h2">{L("Lëshoni diploma që nuk falsifikohen, pa ndryshuar mënyrën si punoni.", "Issue diplomas that cannot be forged, without changing how you work.")}</h2>
              <ul className="i-list">
                <li><span><FileSpreadsheet size={18} aria-hidden /></span><div><b>{L("Lëshim në grup me CSV", "Bulk issue by CSV")}</b><p>{L("Ngarkoni listën e të diplomuarve, shihni paraprakisht, lëshoni. Çdo rresht me rezultatin e vet.", "Upload the graduate list, preview, issue. Every row with its own result.")}</p></div></li>
                <li><span><GitBranch size={18} aria-hidden /></span><div><b>{L("Korrigjim dhe revokim transparent", "Transparent correction and revocation")}</b><p>{L("Një gabim në notë? Version i ri me arsye publike. Versioni i vjetër mbetet i lexueshëm.", "A wrong grade? A new version with a public reason. The old one stays readable.")}</p></div></li>
                <li><span><Users size={18} aria-hidden /></span><div><b>{L("Role të qarta", "Clear roles")}</b><p>{L("Administratori sheh akreditimin dhe stafin; stafi lëshon dhe revokon. Akreditori mbikëqyr institucionet.", "Admins see accreditation and staff; staff issue and revoke. The accreditor oversees institutions.")}</p></div></li>
              </ul>
              <p className="i-free"><b>{L("Falas për punëdhënësit dhe të diplomuarit · shkollat: 250 certifikatat e para në vit falas", "Free for employers and graduates · schools: first 250 certificates a year free")}</b></p>
              <ul className="i-answers">
                <li>{L("Mbani dizajnin dhe kërkimin tuaj: ngarkoni vetëm PDF-të që i dërgoni tashmë.", "Keep your design and your own lookup: just upload the PDFs you already send.")}</li>
                <li>{L("Pa portofol, pa monedha, pa llogari për studentët apo punëdhënësit; zinxhiri është një noter publik që as ne nuk mund ta ndryshojmë.", "No wallet, no coins, no accounts for students or employers; the chain is a public notary even we cannot edit.")}</li>
              </ul>
              <div className="u-row" style={{ marginTop: 28 }}>
                <Link className="u-btn primary lg" href="/login">{L("Hyni në panel", "Open the dashboard")}<ArrowRight size={17} className="arrow" aria-hidden /></Link>
              </div>
            </div>
            <div className="i-mock" data-reveal aria-hidden>
              <div className="i-win">
                <div className="i-bar"><i /><i /><i /><span>ura / {L("lësho", "issue")}</span></div>
                <div className="i-body">
                  <div className="i-steps"><span className="done">1</span><em /><span className="done">2</span><em /><span className="now">3</span></div>
                  <div className="i-ok"><BadgeCheck size={26} /><div><b>{L("Certifikata u lëshua", "Certificate issued")}</b><small>{L("E regjistruar dhe e konfirmuar nga zinxhiri", "Registered and confirmed by the chain")}</small></div></div>
                  <div className="i-rows">
                    {[["Arta K.", "Nursing Assistant", "ok"], ["Blend M.", "Web Development", "ok"], ["Drita H.", "Accounting", "warn"]].map(([n, p, s]) => (
                      <div key={n} className="i-row"><span className="av">{n.slice(0, 1)}</span><div><b>{n}</b><small>{p}</small></div><em className={s}>{s === "ok" ? L("Aktive", "Active") : L("Korrigjuar", "Corrected")}</em></div>
                    ))}
                  </div>
                </div>
              </div>
              <span className="s-tag light">{L("Pamje ilustruese, të dhëna demo", "Illustrative view, demo data")}</span>
            </div>
          </div>
        </section>

        {/* 6 · STUDENTS */}
        <section className="p-sec tint" id="studentet" aria-labelledby="stu-title">
          <div className="p-in st-grid">
            <div className="st-phone" data-reveal aria-hidden>
              <div className="st-screen">
                <div className="st-notch" />
                <div className="st-top"><span>{APP_NAME}</span><span className="u-lang"><button aria-pressed="true">SQ</button><button>EN</button></span></div>
                <div className="st-verdict"><span><ShieldCheck size={26} /></span><b>{L("E vlefshme", "Valid")}</b><small>{L("Demo College A ishte i akredituar atë ditë.", "Demo College A was accredited that day.")}</small></div>
                <div className="st-facts">
                  <div><small>{L("Programi", "Programme")}</small><b>Nursing Assistant</b></div>
                  <div><small>{L("Lëshuar", "Issued")}</small><b>12.12.2026</b></div>
                  <div><small>{L("Kodi", "Code")}</small><b className="u-mono">URA-7K2M-9QXD</b></div>
                </div>
                <div className="st-steps"><span><Check />{L("Regjistri", "Record")}</span><span><Check />SHA-256</span><span><Check />{L("Zinxhiri", "Chain")}</span></div>
              </div>
              <span className="s-tag light">{L("Ilustrim", "Illustration")}</span>
            </div>
            <div data-reveal>
              <span className="u-eyebrow"><Smartphone size={13} aria-hidden />{L("Për studentët dhe të diplomuarit", "For students and graduates")}</span>
              <h2 id="stu-title" className="p-h2">{L("Diploma juaj, gjithmonë me vete. E besueshme kudo në botë.", "Your diploma, always with you. Trusted anywhere in the world.")}</h2>
              <div className="st-cards">
                <div><QrCode size={20} aria-hidden /><b>{L("Një skanim mjafton", "One scan is enough")}</b><p>{L("Punëdhënësi skanon QR-në dhe sheh rezultatin menjëherë, pa llogari.", "The employer scans the QR and sees the result at once, no account.")}</p></div>
                <div><Globe2 size={20} aria-hidden /><b>{L("Shqip dhe anglisht", "Albanian and English")}</b><p>{L("Faqja e verifikimit hapet në gjuhën e lexuesit, për aplikime jashtë vendit.", "The verify page opens in the reader's language, for applications abroad.")}</p></div>
                <div><Link2 size={20} aria-hidden /><b>{L("Lidhje për CV", "A link for your CV")}</b><p>{L("Çdo diplomë ka lidhjen e vet publike të verifikimit.", "Every diploma has its own public verification link.")}</p></div>
                <div><EyeOff size={20} aria-hidden /><b>{L("Të dhënat tuaja mbeten tuajat", "Your data stays yours")}</b><p>{L("Regjistri publik nuk përmban emrin, datëlindjen apo notën tuaj.", "The public record holds no name, birth date or grade.")}</p></div>
              </div>
            </div>
          </div>
        </section>

        {/* 7 · CTA */}
        <section className="p-cta" aria-labelledby="cta-title">
          <div className="p-cta-in" data-reveal>
            <div className="p-cta-orb" aria-hidden />
            <h2 id="cta-title">{L("Keni një certifikatë përpara jush?", "Have a certificate in front of you?")}</h2>
            <p>{L("Verifikojeni tani, falas. Ose hyni për të lëshuar diploma për institucionin tuaj.", "Verify it now, for free. Or sign in to issue diplomas for your institution.")}</p>
            <div className="u-row" style={{ justifyContent: "center" }}>
              <Link className="u-btn cyan lg" href="/v"><ScanLine size={18} aria-hidden />{L("Verifiko një certifikatë", "Verify a certificate")}</Link>
              <Link className="u-btn glass lg" href="/login">{L("Hyr në panel", "Sign in")}<ArrowRight size={17} className="arrow" aria-hidden /></Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

function Check() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>;
}
