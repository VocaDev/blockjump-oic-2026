"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, MOCK } from "@/lib/api/client";
import { Building2, Briefcase, Fingerprint, History, Landmark, LogIn, QrCode, Sparkles, Users, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/api/types";
import { errorText, homeFor } from "../../issuer/_ui/hooks";
import { Logo, Spinner, useTitle } from "../../issuer/_ui/components";
import "../../issuer/_ui/ui.css";

const DEMO: { role: Role; label: string; hint: string; icon: LucideIcon }[] = [
  { role: "issuer_admin", label: "Admin i kolegjit", hint: "lëshon, revokon, sheh akreditimin", icon: Building2 },
  { role: "issuer_staff", label: "Staf i kolegjit", hint: "lëshon dhe revokon", icon: Users },
  { role: "accreditor", label: "Akreditori", hint: "pezullon ose akrediton kolegjet", icon: Landmark },
  { role: "verifier", label: "Punëdhënësi", hint: "kontrollon lista certifikatash", icon: Briefcase },
];
// Demo buttons show in mock mode, or when the server runs DEMO_MODE=1 (NEXT_PUBLIC_DEMO_MODE=1 tells the UI).
const SHOW_DEMO = MOCK || process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  useTitle("Hyrja");

  async function go(p: Promise<{ role: Role }>, which: string) {
    setBusy(which); setErr("");
    try { const me = await p; router.replace(homeFor(me.role)); }
    catch (e) { setErr(errorText(e)); setBusy(null); }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) { setErr("Shkruani email-in dhe fjalëkalimin."); return; }
    go(api.login(email, password), "form");
  }

  return (
    <div className="u-login">
      <section className="u-login-art" aria-hidden>
        <Logo />
        <h2>Certifikata që <em>kushdo i verifikon</em> me një skanim.</h2>
        <p>Institucionet lëshojnë, akreditori mbikëqyr, punëdhënësi kontrollon. Çdo version regjistrohet në Compellio Registry dhe lexohet përsëri nga zinxhiri.</p>
        <ul className="u-login-points">
          <li><Fingerprint size={18} />Gjurma e çdo versioni ruhet në zinxhir; një ndryshim i fshehtë del menjëherë.</li>
          <li><QrCode size={18} />Verifikimi është falas dhe pa llogari: skanoni kodin QR.</li>
          <li><History size={18} />Revokimet dhe korrigjimet janë versione të reja, jo fshirje.</li>
        </ul>
      </section>
      <section className="u-login-side">
        <div className="u-login-card">
          <Logo />
          <h1>Mirë se vini</h1>
          <p className="u-sub">Hyrja është për institucionet, akreditorët dhe punëdhënësit.</p>
          {err && <div className="u-alert err" role="alert">{err}</div>}
          <form onSubmit={submit} style={{ display: "grid", gap: 14 }} noValidate>
            <label className="u-field">
              <span>Email</span>
              <input className="u-input" type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="emri@institucioni.edu" />
            </label>
            <label className="u-field">
              <span>Fjalëkalimi</span>
              <div className="u-pw">
                <input className="u-input" type={showPw ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingRight: 70 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? "Fshih fjalëkalimin" : "Shfaq fjalëkalimin"}>{showPw ? "Fshih" : "Shfaq"}</button>
              </div>
            </label>
            <button className="u-btn block lg" disabled={!!busy}>{busy === "form" ? <Spinner /> : <LogIn size={16} aria-hidden />}{busy === "form" ? "Duke hyrë…" : "Hyr"}</button>
          </form>
          {SHOW_DEMO && (
            <>
              <div className="u-sep">ose provoni demon</div>
              <div className="u-demo-box">
                <p><Sparkles size={14} aria-hidden /> Hyni me një klik. Të dhënat janë sintetike.</p>
                <div className="u-demo-btns">
                  {DEMO.map((d) => (
                    <button key={d.role} className="u-demo-btn" disabled={!!busy} onClick={() => go(api.demoLogin(d.role), d.role)} aria-label={`Hyr si ${d.label}: ${d.hint}`}>
                      <span className="u-demo-ico">{busy === d.role ? <span className="u-spinner" style={{ borderColor: "rgba(11,110,79,.25)", borderTopColor: "#0b6e4f" }} /> : <d.icon size={16} aria-hidden />}</span>
                      <span><b>{d.label}</b><small>{d.hint}</small></span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          <p className="u-muted" style={{ marginTop: 20 }}>
            <strong>Doni vetëm të verifikoni një certifikatë?</strong> Nuk duhet hyrje: skanoni kodin QR ose hapni <a className="u-link" href="/v">faqen e verifikimit</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
