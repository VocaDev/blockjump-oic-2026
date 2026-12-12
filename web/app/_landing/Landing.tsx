"use client";
// Public landing page (v4: paper and ink, one accent). Every action on it is real: the code field opens /v/<code>,
// the examples run the real verdict engine on the bundled demo samples, sign-in goes to /login.
// No invented statistics, partners or chain data: illustrations are labelled as such. No decorative motion.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useLang } from "../issuer/_ui/lang";
import { mockOutcome } from "@/lib/verify/mock";
import { ResultCard, VerifyDemo } from "./VerifyDemo";
import { PublicFooter, PublicNav } from "./PublicChrome";
import "../issuer/_ui/ui.css";
import "./landing.css";

export function Landing() {
  const { L } = useLang();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const example = useMemo(() => mockOutcome("MOCK-VALID"), []);

  function check(e: FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase().replace(/\s+/g, "-");
    if (!c) { setErr(L("Shkruani kodin që është në certifikatë.", "Enter the code printed on the certificate.")); return; }
    router.push(`/v/${encodeURIComponent(c)}`);
  }

  return (
    <div className="p-page">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <PublicNav tone="light" />

      <main id="main">
        {/* 1 · HERO: the action, and what the answer looks like */}
        <section className="p-hero" aria-labelledby="hero-title">
          <div className="p-wrap p-hero-grid">
            <div className="p-hero-copy">
              <h1 id="hero-title">{L("Kontrolloni nëse një diplomë është e vërtetë.", "Check whether a diploma is real.")}</h1>
              <p className="p-lead">{L(
                "Shkruani kodin e printuar në certifikatë ose skanoni QR-në. Në pak sekonda shihni nëse është e vlefshme, kush e ka lëshuar dhe nëse institucioni ishte i akredituar atë ditë.",
                "Enter the code printed on the certificate, or scan its QR code. In seconds you see whether it is valid, who issued it, and whether that institution was accredited on the day.",
              )}</p>
              <form className="p-check" onSubmit={check} noValidate>
                <label htmlFor="code">{L("Kodi i certifikatës", "Certificate code")}</label>
                <div className="p-check-row">
                  <input id="code" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder="URA-7K2M-9QXD" autoComplete="off" spellCheck={false} aria-invalid={err ? true : undefined} aria-describedby="code-hint" />
                  <button className="p-btn" type="submit">{L("Kontrollo certifikatën", "Check a certificate")}<ArrowRight size={17} aria-hidden /></button>
                </div>
              </form>
              <p className={`p-hint ${err ? "err" : ""}`} id="code-hint" role={err ? "alert" : undefined}>
                {err || <>{L("Falas dhe pa llogari.", "Free, no account.")} <Link href="/v">{L("Ose skanoni kodin QR", "Or scan the QR code")}</Link></>}
              </p>
              <ul className="p-ticks">
                <li>{L("Kontrolli bëhet në shfletuesin tuaj", "The check runs in your browser")}</li>
                <li>{L("Krahasohet me zinxhirin publik në Compellio Registry", "Compared with the public chain on the Compellio Registry")}</li>
                <li>{L("Emri i mbajtësit nuk publikohet", "The holder's name is never published")}</li>
              </ul>
            </div>
            <figure className="p-hero-fig">
              <figcaption>{L("Si duket një rezultat", "What a result looks like")}</figcaption>
              <ResultCard res={example} code="MOCK-VALID" />
              <p className="p-cap">{L("Shembull me të dhëna demo, nga motori i vërtetë i verifikimit.", "Example with demo data, produced by the real verification engine.")}</p>
            </figure>
          </div>
        </section>

        {/* 2 · THE FOUR ANSWERS */}
        <section className="p-sec alt" id="demo" aria-labelledby="demo-title">
          <div className="p-wrap">
            <div className="p-head">
              <h2 id="demo-title">{L("Katër përgjigje të qarta, pa hamendje", "Four clear answers, no guesswork")}</h2>
              <p>{L("Zgjidhni një shembull dhe shihni çfarë sheh një punëdhënës kur kontrollon një certifikatë: e vlefshme, e ndryshuar, e revokuar ose e pavlefshme.", "Pick a sample and see what an employer sees when checking a certificate: valid, changed, revoked or not valid.")}</p>
            </div>
            <VerifyDemo />
          </div>
        </section>

        {/* 3 · HOW IT WORKS */}
        <section className="p-sec" id="si-funksionon" aria-labelledby="how-title">
          <div className="p-wrap">
            <div className="p-head">
              <h2 id="how-title">{L("Nga salla e diplomimit te tavolina e punëdhënësit, në tre hapa", "From the graduation hall to the employer's desk, in three steps")}</h2>
            </div>
            <ol className="p-steps">
              <li>
                <span className="n">1</span>
                <h3>{L("Institucioni lëshon", "The institution issues")}</h3>
                <p>{L("Një nga një ose me CSV. Ura e regjistron certifikatën në Compellio Registry dhe e lexon përsëri nga zinxhiri para se ta quajë të suksesshme.", "One by one or by CSV. Ura registers the certificate on the Compellio Registry and reads it back from the chain before calling it a success.")}</p>
              </li>
              <li>
                <span className="n">2</span>
                <h3>{L("Studenti merr PDF-në", "The graduate gets the PDF")}</h3>
                <p>{L("Një PDF gati për printim me kod QR unik. E njëjta diplomë punon në letër, me email ose në LinkedIn.", "A print-ready PDF with a unique QR code. The same diploma works on paper, by email or on LinkedIn.")}</p>
              </li>
              <li>
                <span className="n">3</span>
                <h3>{L("Kushdo e kontrollon", "Anyone checks it")}</h3>
                <p>{L("Skanimi hap faqen publike. Shfletuesi rillogarit gjurmën e çdo versioni dhe e krahason me zinxhirin. Pa telefonata, pa pritje.", "The scan opens the public page. The browser recomputes each version's fingerprint and compares it with the chain. No calls, no waiting.")}</p>
              </li>
            </ol>
          </div>
        </section>

        {/* 4 · WHY IT CAN BE TRUSTED */}
        <section className="p-sec alt" id="siguria" aria-labelledby="sec-title">
          <div className="p-wrap p-two">
            <div>
              <h2 id="sec-title" className="p-h2">{L("Besimi nuk mbështetet te serveri ynë, por te zinxhiri publik", "Trust does not rest on our server, but on the public chain")}</h2>
              <p className="p-body">{L("Çdo certifikatë ka një gjurmë kriptografike (SHA-256) të shkruar në zinxhir. Nëse ndryshon edhe një shkronjë, gjurma nuk përputhet më, dhe kushdo e sheh.", "Every certificate has a cryptographic fingerprint (SHA-256) written on the chain. Change a single letter and the fingerprint no longer matches, and anyone can see it.")}</p>
              <figure className="p-hist">
                <figcaption>{L("Historia e një certifikate", "The history of one certificate")}</figcaption>
                <table>
                  <thead><tr><th scope="col">{L("Versioni", "Version")}</th><th scope="col">{L("Ngjarja", "Event")}</th><th scope="col">{L("Gjurma në zinxhir", "Fingerprint on the chain")}</th></tr></thead>
                  <tbody>
                    <tr><td>v1</td><td><span className="st ok">{L("Lëshuar", "Issued")}</span></td><td>{L("përputhet", "matches")}</td></tr>
                    <tr><td>v2</td><td><span className="st warn">{L("Korrigjuar", "Corrected")}</span></td><td>{L("përputhet", "matches")}</td></tr>
                    <tr><td>v3</td><td><span className="st bad">{L("Revokuar", "Revoked")}</span></td><td>{L("përputhet", "matches")}</td></tr>
                  </tbody>
                </table>
                <p className="p-cap">{L("Ilustrim. Korrigjimet dhe revokimet janë versione të reja me arsye publike, jo fshirje.", "Illustration. Corrections and revocations are new versions with a public reason, not deletions.")}</p>
              </figure>
            </div>
            <dl className="p-facts">
              <div>
                <dt>{L("Kontrolli bëhet në pajisjen tuaj", "Checked on your device")}</dt>
                <dd>{L("Shfletuesi e lexon zinxhirin vetë. Ura nuk është burim besimi; edhe një server i komprometuar nuk mund ta kalojë një falsifikim.", "Your browser reads the chain itself. Ura is not the source of trust; even a compromised server cannot pass a forgery.")}</dd>
              </div>
              <div>
                <dt>{L("Akreditimi i asaj dite", "Accreditation on that day")}</dt>
                <dd>{L("Çdo certifikatë kontrollohet kundrejt statusit të institucionit në ditën e regjistrimit, jo vetëm sot.", "Every certificate is checked against the institution's status on the day it was recorded, not just today.")}</dd>
              </div>
              <div>
                <dt>{L("Privatësia e mbajtësit", "Holder privacy")}</dt>
                <dd>{L("Emri, data e lindjes dhe nota nuk dalin në regjistrin publik. Aty është vetëm një hash me kripë.", "Name, date of birth and grade never appear in the public record. Only a salted hash does.")}</dd>
              </div>
              <div>
                <dt>{L("Prova që merrni me vete", "Proof you can take with you")}</dt>
                <dd>{L("Shkarkoni paketën e provës (.json) dhe kontrollojeni sërish kundrejt zinxhirit, kudo dhe kurdo.", "Download the evidence bundle (.json) and check it again against the chain, anywhere, any time.")}</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 5 · INSTITUTIONS */}
        <section className="p-sec" id="institucionet" aria-labelledby="inst-title">
          <div className="p-wrap p-two">
            <div>
              <h2 id="inst-title" className="p-h2">{L("Për universitetet dhe institucionet: diploma që nuk falsifikohen, pa ndryshuar mënyrën si punoni", "For universities and institutions: diplomas that cannot be forged, without changing how you work")}</h2>
              <ul className="p-list">
                <li><b>{L("Lëshim në grup me CSV", "Bulk issue by CSV")}</b><p>{L("Ngarkoni listën e të diplomuarve, shihni paraprakisht, lëshoni. Çdo rresht me rezultatin e vet.", "Upload the graduate list, preview, issue. Every row with its own result.")}</p></li>
                <li><b>{L("Korrigjim dhe revokim transparent", "Transparent correction and revocation")}</b><p>{L("Një gabim në notë? Version i ri me arsye publike. Versioni i vjetër mbetet i lexueshëm.", "A wrong grade? A new version with a public reason. The old one stays readable.")}</p></li>
                <li><b>{L("Role të qarta", "Clear roles")}</b><p>{L("Administratori sheh akreditimin dhe stafin; stafi lëshon dhe revokon. Akreditori mbikëqyr institucionet.", "Admins see accreditation and staff; staff issue and revoke. The accreditor oversees institutions.")}</p></li>
              </ul>
              <p className="p-free">{L("Falas për punëdhënësit dhe të diplomuarit. Shkollat: 250 certifikatat e para në vit falas.", "Free for employers and graduates. Schools: the first 250 certificates a year are free.")}</p>
              <ul className="p-answers">
                <li>{L("Mbani dizajnin dhe kërkimin tuaj: ngarkoni vetëm PDF-të që i dërgoni tashmë.", "Keep your design and your own lookup: just upload the PDFs you already send.")}</li>
                <li>{L("Pa portofol, pa monedha, pa llogari për studentët apo punëdhënësit; zinxhiri është një noter publik që as ne nuk mund ta ndryshojmë.", "No wallet, no coins, no accounts for students or employers; the chain is a public notary even we cannot edit.")}</li>
              </ul>
              <div className="p-actions">
                <Link className="p-btn" href="/login">{L("Hyni në panel", "Open the dashboard")}<ArrowRight size={17} aria-hidden /></Link>
                <Link className="p-btn ghost" href="/s/ISS-A">{L("Shihni faqen publike të një shkolle", "See a school's public page")}</Link>
              </div>
            </div>
            <figure className="p-reg" aria-label={L("Pamje ilustruese e panelit të institucionit", "Illustrative view of the institution dashboard")}>
              <figcaption>{L("Paneli i institucionit", "The institution's dashboard")}</figcaption>
              <table>
                <thead><tr><th scope="col">{L("Kodi", "Code")}</th><th scope="col">{L("Programi", "Programme")}</th><th scope="col">{L("Statusi", "Status")}</th></tr></thead>
                <tbody>
                  <tr><td className="u-mono">URA-7K2M-9QXD</td><td>Nursing Assistant</td><td><span className="st ok">{L("Aktive", "Active")}</span></td></tr>
                  <tr><td className="u-mono">URA-4H8T-2WNB</td><td>Web Development</td><td><span className="st ok">{L("Aktive", "Active")}</span></td></tr>
                  <tr><td className="u-mono">URA-9C3R-6LPF</td><td>Accounting</td><td><span className="st warn">{L("Korrigjuar", "Corrected")}</span></td></tr>
                </tbody>
              </table>
              <p className="p-cap">{L("Pamje ilustruese, të dhëna demo.", "Illustrative view, demo data.")}</p>
            </figure>
          </div>
        </section>

        {/* 6 · STUDENTS */}
        <section className="p-sec alt" id="studentet" aria-labelledby="stu-title">
          <div className="p-wrap">
            <div className="p-head">
              <h2 id="stu-title">{L("Për studentët dhe të diplomuarit: diploma juaj, gjithmonë me vete", "For students and graduates: your diploma, always with you")}</h2>
            </div>
            <dl className="p-cols4">
              <div><dt>{L("Një skanim mjafton", "One scan is enough")}</dt><dd>{L("Punëdhënësi skanon QR-në dhe sheh rezultatin menjëherë, pa llogari.", "The employer scans the QR and sees the result at once, no account.")}</dd></div>
              <div><dt>{L("Shqip dhe anglisht", "Albanian and English")}</dt><dd>{L("Faqja e kontrollit hapet në gjuhën e lexuesit, për aplikime jashtë vendit.", "The check page opens in the reader's language, for applications abroad.")}</dd></div>
              <div><dt>{L("Lidhje për CV", "A link for your CV")}</dt><dd>{L("Çdo diplomë ka lidhjen e vet publike të kontrollit.", "Every diploma has its own public link for checking.")}</dd></div>
              <div><dt>{L("Të dhënat tuaja mbeten tuajat", "Your data stays yours")}</dt><dd>{L("Regjistri publik nuk përmban emrin, datëlindjen apo notën tuaj.", "The public record holds no name, birth date or grade.")}</dd></div>
            </dl>
          </div>
        </section>

        {/* 7 · CLOSING ACTION */}
        <section className="p-sec p-end" aria-labelledby="cta-title">
          <div className="p-wrap">
            <h2 id="cta-title">{L("Keni një certifikatë përpara jush?", "Have a certificate in front of you?")}</h2>
            <p className="p-body">{L("Kontrolloheni tani, falas. Ose hyni për të lëshuar diploma për institucionin tuaj.", "Check it now, for free. Or sign in to issue diplomas for your institution.")}</p>
            <div className="p-actions">
              <Link className="p-btn" href="/v">{L("Kontrollo certifikatën", "Check a certificate")}<ArrowRight size={17} aria-hidden /></Link>
              <Link className="p-btn ghost" href="/login">{L("Hyr në panel", "Sign in")}</Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
