"use client";
// Sign in. The auth logic is unchanged (api.login / api.demoLogin, then the role's home); only the experience is new.
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Briefcase, Building2, Eye, EyeOff, Landmark, Lock, Mail, ScanLine, Users, type LucideIcon } from "lucide-react";
import { api, MOCK } from "@/lib/api/client";
import type { Role } from "@/lib/api/types";
import { errorText, homeFor } from "../../issuer/_ui/hooks";
import { Spinner, useTitle } from "../../issuer/_ui/components";
import { useLang } from "../../issuer/_ui/lang";
import { AuthLayout } from "../AuthLayout";

// Demo buttons show in mock mode, or when the server runs DEMO_MODE=1 (NEXT_PUBLIC_DEMO_MODE=1 tells the UI).
const SHOW_DEMO = MOCK || process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [tried, setTried] = useState(false);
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
  const emailBad = tried && !/^\S+@\S+\.\S+$/.test(email.trim());
  const pwBad = tried && !password;
  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || !password) { setErr(L("Shkruani një email të vlefshëm dhe fjalëkalimin.", "Enter a valid email and your password.")); return; }
    go(api.login(email.trim(), password), "form");
  }

  return (
    <AuthLayout>
      <div className="a-card">
        <span className="u-eyebrow"><Lock size={12} aria-hidden />{L("Hapësira e punës", "Workspace")}</span>
        <h1>{L("Mirë se u kthyet", "Welcome back")}</h1>
        <p className="a-lead">{L("Hyrja është për institucionet, akreditorin dhe punëdhënësit. Llogaritë krijohen nga institucioni juaj; nuk ka regjistrim publik.", "Sign-in is for institutions, the accreditor and employers. Accounts are created by your organisation; there is no public sign-up.")}</p>
        {err && <div className="u-alert err" role="alert">{err}</div>}
        <form onSubmit={submit} className="a-form" noValidate>
          <div className={`u-field ${emailBad ? "bad" : ""}`}>
            <label htmlFor="email"><span>Email</span></label>
            <div className="u-input-ico">
              <Mail size={17} aria-hidden />
              <input id="email" className="u-input" type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L("emri@institucioni.edu", "name@institution.edu")} aria-invalid={emailBad || undefined} />
            </div>
            {emailBad && <small className="u-field-err">{L("Shkruani një adresë emaili të vlefshme.", "Enter a valid email address.")}</small>}
          </div>
          <div className={`u-field ${pwBad ? "bad" : ""}`}>
            <div className="a-label-row"><label htmlFor="pw"><span>{L("Fjalëkalimi", "Password")}</span></label><Link href="/forgot">{L("Keni harruar fjalëkalimin?", "Forgot password?")}</Link></div>
            <div className="u-pw u-input-ico">
              <Lock size={17} aria-hidden />
              <input id="pw" className="u-input" type={showPw ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingRight: 92 }} aria-invalid={pwBad || undefined} />
              <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? L("Fshih fjalëkalimin", "Hide password") : L("Shfaq fjalëkalimin", "Show password")} aria-pressed={showPw}>
                {showPw ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}{showPw ? L("Fshih", "Hide") : L("Shfaq", "Show")}
              </button>
            </div>
            {pwBad && <small className="u-field-err">{L("Shkruani fjalëkalimin.", "Enter your password.")}</small>}
          </div>
          <button className="u-btn primary block lg" disabled={!!busy}>{busy === "form" ? <Spinner /> : null}{busy === "form" ? L("Duke hyrë…", "Signing in…") : L("Hyr", "Sign in")}{busy !== "form" && <ArrowRight size={17} className="arrow" aria-hidden />}</button>
        </form>
        {SHOW_DEMO && (
          <>
            <div className="u-sep">{L("ose hyni në demo me një klik", "or enter the demo in one click")}</div>
            <div className="a-demo">
              {DEMO.map((d) => (
                <button key={d.role} type="button" disabled={!!busy} onClick={() => go(api.demoLogin(d.role), d.role)} aria-label={L(`Hyr si ${d.label}: ${d.hint}`, `Sign in as ${d.label}: ${d.hint}`)}>
                  <span className="ico">{busy === d.role ? <span className="u-spinner" /> : <d.icon size={17} aria-hidden />}</span>
                  <span><b>{d.label}</b><small>{d.hint}</small></span>
                </button>
              ))}
            </div>
          </>
        )}
        <div className="a-alt">
          <ScanLine size={18} aria-hidden />
          <p><b>{L("Doni vetëm të verifikoni një certifikatë?", "Just want to verify a certificate?")}</b> {L("Nuk duhet hyrje:", "No sign-in needed:")} <a className="u-link" href="/v">{L("hapni faqen e verifikimit", "open the verify page")}</a>.</p>
        </div>
      </div>
    </AuthLayout>
  );
}
