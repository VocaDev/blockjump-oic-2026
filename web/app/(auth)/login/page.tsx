"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, MOCK } from "@/lib/api/client";
import { Building2, Landmark, LogIn, ShieldCheck, Users, Briefcase, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/api/types";
import { errorText, homeFor } from "../../issuer/_ui/hooks";
import { Spinner, useTitle } from "../../issuer/_ui/components";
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
      <div className="u-login-card">
        <div style={{ fontSize: 28, fontWeight: 800, color: "#0b6e4f", display: "flex", alignItems: "center", gap: 8 }}><ShieldCheck size={28} aria-hidden /> Ura</div>
        <p className="u-sub" style={{ marginTop: 4 }}>Certifikata që kushdo i verifikon me një skanim. Hyrja është për institucionet, akreditorët dhe punëdhënësit.</p>
        {err && <div className="u-alert err" role="alert">{err}</div>}
        {SHOW_DEMO && (
          <div className="u-demo-box">
            <p><strong>Demo:</strong> hyni me një klik në një nga rolet.</p>
            <div className="u-demo-btns">
              {DEMO.map((d) => (
                <button key={d.role} className="u-btn ghost small" disabled={!!busy} onClick={() => go(api.demoLogin(d.role), d.role)} title={d.hint}>
                  {busy === d.role ? <>…</> : <><d.icon size={15} aria-hidden /> {d.label}</>}
                </button>
              ))}
            </div>
          </div>
        )}
        <form onSubmit={submit} className="u-grid2" style={{ gridTemplateColumns: "1fr" }} noValidate>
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
          <button className="u-btn block" disabled={!!busy}>{busy === "form" ? <Spinner /> : <LogIn size={16} aria-hidden />}{busy === "form" ? "Duke hyrë…" : "Hyr"}</button>
        </form>
        <p className="u-muted" style={{ marginTop: 18 }}>
          <strong>Doni vetëm të verifikoni një certifikatë?</strong> Nuk duhet hyrje: skanoni kodin QR në certifikatë ose hapni <a className="u-link" href="/v">faqen e verifikimit</a>.
        </p>
      </div>
    </div>
  );
}
