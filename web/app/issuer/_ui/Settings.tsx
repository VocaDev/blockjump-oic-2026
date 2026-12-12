"use client";
// Profile and settings, shared by every role.
import { Building2, Globe2, KeyRound, LogOut, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import type { IssuerSummary, Me } from "@/lib/api/types";
import { isNui, isVerified } from "@/lib/issuers/details";
import { CopyButton, IssuerStatusBadge, Spinner, useTitle } from "./components";
import { errorText } from "./hooks";
import { PageHeader } from "./kit";
import { useLang, type Lang } from "./lang";
import { useIssuerMe } from "./me-context";

export function SettingsPage() {
  const me = useIssuerMe();
  const router = useRouter();
  const { L, t, lang, setLang } = useLang();
  useTitle(L("Profili dhe cilësimet", "Profile and settings"));
  if (!me) return null;
  const role: Record<Me["role"], { label: string; can: string }> = {
    issuer_admin: { label: L("Admin i institucionit", "Institution admin"), can: L("Lëshon, korrigjon dhe revokon certifikata; sheh akreditimin dhe stafin.", "Issues, corrects and revokes certificates; sees accreditation and staff.") },
    issuer_staff: { label: L("Staf i institucionit", "Institution staff"), can: L("Lëshon, korrigjon dhe revokon certifikata.", "Issues, corrects and revokes certificates.") },
    accreditor: { label: t("role.schoolVerifier"), can: t("verifier.permissions") },
    verifier: { label: L("Punëdhënësi", "Employer"), can: L("Kontrollon lista certifikatash me CSV dhe ruan kontrollet.", "Checks lists of certificates by CSV and keeps the checks.") },
  };
  const LANGS: { l: Lang; name: string; hint: string }[] = [
    { l: "sq", name: "Shqip", hint: L("Gjuha e paracaktuar", "Default language") },
    { l: "en", name: "English", hint: L("Anglisht", "English") },
  ];
  return (
    <div className="u-settings">
      <PageHeader eyebrow={L("Llogaria", "Account")} title={L("Profili dhe cilësimet", "Profile and settings")} sub={L("Të dhënat e llogarisë suaj dhe preferencat e kësaj pajisjeje.", "Your account details and the preferences on this device.")} />
      <section className="u-card u-enter">
        <div className="u-profile-head">
          <span className="u-avatar" aria-hidden>{me.email.slice(0, 2)}</span>
          <div style={{ minWidth: 0 }}>
            <h2 className="u-h2" style={{ overflowWrap: "anywhere" }}>{me.email.split("@")[0]}</h2>
            <div className="u-row" style={{ gap: 8, marginTop: 6 }}><span className="u-badge blue">{role[me.role].label}</span><span className="u-muted">{me.orgName}</span></div>
          </div>
        </div>
      </section>
      <section className="u-card u-enter-2" aria-labelledby="acc-h">
        <div className="u-section-title"><b id="acc-h">{L("Llogaria", "Account")}</b></div>
        <div className="u-set-row"><div><b><Mail size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />Email</b><small>{L("Përdoret për hyrje", "Used to sign in")}</small></div><div className="u-mono" style={{ fontSize: 14 }}>{me.email}</div></div>
        <div className="u-set-row"><div><b><Building2 size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Organizata", "Organisation")}</b><small>{L("Ku bën pjesë llogaria", "Where the account belongs")}</small></div><div><b>{me.orgName}</b> <span className="u-muted u-mono">{me.orgId}</span><CopyButton text={me.orgId} /></div></div>
        <div className="u-set-row"><div><b><ShieldCheck size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Roli dhe lejet", "Role and permissions")}</b><small>{L("Kontrollohen në server për çdo veprim", "Checked on the server for every action")}</small></div><div>{role[me.role].can}</div></div>
        <div className="u-set-row"><div><b><KeyRound size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Fjalëkalimi", "Password")}</b><small>{L("Menaxhohet nga organizata juaj", "Managed by your organisation")}</small></div><div className="u-muted">{L("Për një fjalëkalim të ri, kontaktoni administratorin e organizatës suaj. Sesioni mbyllet vetë pas 12 orësh.", "For a new password, contact your organisation's administrator. The session ends by itself after 12 hours.")}</div></div>
      </section>
      {me.role === "issuer_admin" && <SchoolProfile />}
      <section className="u-card u-enter-3" aria-labelledby="pref-h">
        <div className="u-section-title"><b id="pref-h">{L("Preferencat", "Preferences")}</b></div>
        <div className="u-set-row">
          <div><b><Globe2 size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Gjuha e ndërfaqes", "Interface language")}</b><small>{L("Ruhet në këtë shfletues dhe vlen për çdo faqe", "Saved in this browser, applies to every page")}</small></div>
          <div className="u-lang-cards" role="group" aria-label={L("Gjuha", "Language")}>
            {LANGS.map((x) => <button key={x.l} type="button" lang={x.l} className="u-lang-card" aria-pressed={lang === x.l} onClick={() => setLang(x.l)}><b>{x.name}</b><small>{x.hint}</small></button>)}
          </div>
        </div>
        <div className="u-set-row">
          <div><b><LogOut size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Sesioni", "Session")}</b><small>{L("Dilni nga kjo pajisje", "Sign out of this device")}</small></div>
          <div><button className="u-btn ghost" onClick={async () => { await api.logout().catch(() => {}); router.replace("/login"); }}><LogOut size={16} aria-hidden />{L("Dil", "Sign out")}</button></div>
        </div>
      </section>
    </div>
  );
}

function SchoolProfile() {
  const { t } = useLang();
  const [profile, setProfile] = useState<IssuerSummary | null>(null);
  const [nui, setNui] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    api.issuerProfile().then((school) => {
      if (!active) return;
      setProfile(school);
      setNui(school.nui ?? "");
    }, (e) => { if (active) setErr(errorText(e)); });
    return () => { active = false; };
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy || !profile || !isNui(nui)) return;
    setBusy(true);
    setErr("");
    setSaved(false);
    try {
      setProfile(await api.updateIssuerNui(nui));
      setSaved(true);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="u-card u-enter-2" aria-labelledby="school-profile-h">
      <div className="u-section-title"><b id="school-profile-h">{t("school.profile")}</b>{profile && <IssuerStatusBadge s={profile.status} />}</div>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {profile && <form onSubmit={save}>
        <label className="u-field"><span>NUI</span>
          <input className="u-input" type="text" inputMode="numeric" pattern="[0-9]{9}" maxLength={9} required
            value={nui} disabled={busy} aria-describedby="school-nui-note"
            onChange={(e) => { setNui(e.target.value); setSaved(false); }} />
          <small id="school-nui-note">{t("school.nuiNote")}</small>
        </label>
        {isVerified(profile.status) && isNui(nui) && nui !== profile.nui && <p className="u-muted">{t("school.nuiRecheck")}</p>}
        <div className="u-row">
          <button className="u-btn" type="submit" disabled={busy || !isNui(nui) || nui === profile.nui}>{busy && <Spinner />}{t("school.save")}</button>
          {saved && <span className="u-muted" role="status">{t("school.nuiSaved")}</span>}
        </div>
      </form>}
      {profile && <SchoolEmail profile={profile} onProfile={setProfile} />}
    </section>
  );
}

/** Website + an email on the website's own domain, proved with a 6-digit code (the Verifier cannot verify the school before). */
function SchoolEmail({ profile, onProfile }: { profile: IssuerSummary; onProfile: (p: IssuerSummary) => void }) {
  const { t } = useLang();
  const [website, setWebsite] = useState(profile.website ?? "");
  const [email, setEmail] = useState(profile.contactEmail ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"send" | "verify" | null>(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const changed = website.trim() !== (profile.website ?? "") || email.trim().toLowerCase() !== (profile.contactEmail ?? "");

  async function run(kind: "send" | "verify", job: () => Promise<IssuerSummary>, done: string) {
    if (busy) return;
    setBusy(kind);
    setErr("");
    setNote("");
    try {
      const next = await job();
      onProfile(next);
      setWebsite(next.website ?? "");
      setEmail(next.contactEmail ?? "");
      setCode("");
      setNote(done);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ marginTop: 20 }} aria-labelledby="school-email-h">
      <div className="u-section-title">
        <b id="school-email-h">{t("school.email.title")}</b>
        {profile.emailVerified
          ? <span className="u-badge green">{t("school.email.verifiedDomain", { domain: profile.emailDomain ?? "" })}</span>
          : <span className="u-badge grey">{t("school.email.notVerified")}</span>}
      </div>
      <p className="u-muted">{t("school.email.intro")}</p>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {note && <div className="u-alert ok" role="status">{note}</div>}
      <form onSubmit={(e) => { e.preventDefault(); if (changed || !profile.emailVerified) run("send", () => api.sendSchoolEmailCode(website.trim(), email.trim()), t("school.email.sent")); }}>
        <label className="u-field"><span>{t("school.email.website")}</span>
          <input className="u-input" type="url" required placeholder="https://college.edu" value={website} disabled={!!busy} onChange={(e) => setWebsite(e.target.value)} />
        </label>
        <label className="u-field"><span>{t("school.email.address")}</span>
          <input className="u-input" type="email" required placeholder="registrar@college.edu" value={email} disabled={!!busy} onChange={(e) => setEmail(e.target.value)} />
          <small>{t("school.email.note")}</small>
        </label>
        <div className="u-row">
          <button className="u-btn" type="submit" disabled={!!busy || (profile.emailVerified && !changed) || !website.trim() || !email.trim()}>{busy === "send" && <Spinner />}{t(profile.contactEmail && !changed ? "school.email.resend" : "school.email.send")}</button>
        </div>
      </form>
      {profile.contactEmail && !profile.emailVerified && !changed && (
        <form onSubmit={(e) => { e.preventDefault(); if (/^[0-9]{6}$/.test(code)) run("verify", () => api.confirmSchoolEmail(code), t("school.email.done")); }} style={{ marginTop: 12 }}>
          <label className="u-field"><span>{t("school.email.code")}</span>
            <input className="u-input u-mono" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} disabled={!!busy}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-describedby="school-email-code-note" />
            <small id="school-email-code-note">{t("school.email.codeNote", { email: profile.contactEmail })}</small>
          </label>
          <div className="u-row"><button className="u-btn" type="submit" disabled={!!busy || code.length !== 6}>{busy === "verify" && <Spinner />}{t("school.email.confirm")}</button></div>
        </form>
      )}
    </div>
  );
}
