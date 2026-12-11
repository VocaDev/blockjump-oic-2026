"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, MOCK } from "@/lib/api/client";
import { Building2, Briefcase, Fingerprint, History, Landmark, LogIn, QrCode, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/api/types";
import { errorText, homeFor } from "../../issuer/_ui/hooks";
import { Logo, Spinner, useTitle } from "../../issuer/_ui/components";
import { LangToggle, useLang } from "../../issuer/_ui/lang";
import "../../issuer/_ui/ui.css";

// Demo buttons show in mock mode, or when the server runs DEMO_MODE=1 (NEXT_PUBLIC_DEMO_MODE=1 tells the UI).
const SHOW_DEMO = MOCK || process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const { L } = useLang();
  useTitle(L("Hyrja", "Sign in"));
  const DEMO: { role: Role; label: string; hint: string; icon: LucideIcon }[] = [
    { role: "issuer_admin", label: L("Admin i kolegjit", "College admin"), hint: L("lëshon, revokon, sheh akreditimin", "issues, revokes, sees accreditation"), icon: Building2 },
    { role: "issuer_staff", label: L("Staf i kolegjit", "College staff"), hint: L("lëshon dhe revokon", "issues and revokes"), icon: Users },
    { role: "accreditor", label: L("Akreditori", "Accreditor"), hint: L("pezullon ose akrediton kolegjet", "suspends or accredits colleges"), icon: Landmark },
    { role: "verifier", label: L("Punëdhënësi", "Employer"), hint: L("kontrollon lista certifikatash", "checks lists of certificates"), icon: Briefcase },
  ];

  async function go(p: Promise<{ role: Role }>, which: string) {
    setBusy(which); setErr("");
    try { const me = await p; router.replace(homeFor(me.role)); }
    catch (e) { setErr(errorText(e)); setBusy(null); }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) { setErr(L("Shkruani email-in dhe fjalëkalimin.", "Enter your email and password.")); return; }
    go(api.login(email, password), "form");
  }

  return (
    <div className="u-login">
      <section className="u-login-art" aria-hidden>
        <Logo />
        <h2>{L("Certifikata që kushdo i verifikon me një skanim.", "Certificates anyone can verify with one scan.")}</h2>
        <p>{L("Institucionet lëshojnë, akreditori mbikëqyr, punëdhënësi kontrollon. Çdo version regjistrohet në Compellio Registry dhe lexohet përsëri nga zinxhiri.", "Institutions issue, the accreditor oversees, the employer checks. Every version is registered on the Compellio Registry and read back from the chain.")}</p>
        <ul className="u-login-points">
          <li><Fingerprint size={18} />{L("Gjurma e çdo versioni ruhet në zinxhir; një ndryshim i fshehtë del menjëherë.", "Each version\u2019s fingerprint lives on the chain; a hidden change shows up at once.")}</li>
          <li><QrCode size={18} />{L("Verifikimi është falas dhe pa llogari: skanoni kodin QR.", "Verifying is free and needs no account: scan the QR code.")}</li>
          <li><History size={18} />{L("Revokimet dhe korrigjimet janë versione të reja, jo fshirje.", "Revocations and corrections are new versions, not deletions.")}</li>
        </ul>
      </section>
      <section className="u-login-side">
        <div className="u-login-card">
          <div className="u-login-top"><Logo /><LangToggle /></div>
          <h1>{L("Mirë se vini", "Welcome")}</h1>
          <p className="u-sub">{L("Hyrja është për institucionet, akreditorët dhe punëdhënësit.", "Sign-in is for institutions, accreditors and employers.")}</p>
          {err && <div className="u-alert err" role="alert">{err}</div>}
          <form onSubmit={submit} style={{ display: "grid", gap: 14 }} noValidate>
            <label className="u-field">
              <span>Email</span>
              <input className="u-input" type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L("emri@institucioni.edu", "name@institution.edu")} />
            </label>
            <label className="u-field">
              <span>{L("Fjalëkalimi", "Password")}</span>
              <div className="u-pw">
                <input className="u-input" type={showPw ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingRight: 70 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? L("Fshih fjalëkalimin", "Hide password") : L("Shfaq fjalëkalimin", "Show password")}>{showPw ? L("Fshih", "Hide") : L("Shfaq", "Show")}</button>
              </div>
            </label>
            <button className="u-btn block lg" disabled={!!busy}>{busy === "form" ? <Spinner /> : <LogIn size={16} aria-hidden />}{busy === "form" ? L("Duke hyrë…", "Signing in…") : L("Hyr", "Sign in")}</button>
          </form>
          {SHOW_DEMO && (
            <>
              <div className="u-sep">{L("ose provoni demon", "or try the demo")}</div>
              <div className="u-demo-box">
                <p>{L("Hyni me një klik. Të dhënat janë sintetike.", "Sign in with one click. The data is synthetic.")}</p>
                <div className="u-demo-btns">
                  {DEMO.map((d) => (
                    <button key={d.role} className="u-demo-btn" disabled={!!busy} onClick={() => go(api.demoLogin(d.role), d.role)} aria-label={L(`Hyr si ${d.label}: ${d.hint}`, `Sign in as ${d.label}: ${d.hint}`)}>
                      <span className="u-demo-ico">{busy === d.role ? <span className="u-spinner" style={{ borderColor: "rgba(11,110,79,.25)", borderTopColor: "#0b6e4f" }} /> : <d.icon size={16} aria-hidden />}</span>
                      <span><b>{d.label}</b><small>{d.hint}</small></span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          <p className="u-muted" style={{ marginTop: 20 }}>
            <strong>{L("Doni vetëm të verifikoni një certifikatë?", "Just want to verify a certificate?")}</strong> {L("Nuk duhet hyrje: skanoni kodin QR ose hapni", "No sign-in needed: scan the QR code or open the")} <a className="u-link" href="/v">{L("faqen e verifikimit", "verify page")}</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
