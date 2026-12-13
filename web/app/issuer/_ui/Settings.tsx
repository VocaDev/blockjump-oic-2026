"use client";
// Profile and settings, shared by every role.
import { Building2, Globe2, KeyRound, LogOut, Mail, PenLine, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import type { IssuerSummary, Me } from "@/lib/api/types";
import { isNui, isVerified } from "@/lib/issuers/details";
import { createDeviceKey, hasDeviceKey } from "@/lib/keys/device";
import { keyFingerprint } from "@/lib/tar/sig";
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
    verifier: { label: L("Punëdhënësi", "Employer"), can: L("Kontrollon lista certifikatash nga një skedar Excel dhe ruan kontrollet.", "Checks lists of certificates from an Excel file and keeps the checks.") },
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
      {(me.role === "issuer_admin" || me.role === "issuer_staff") && <SigningKey admin={me.role === "issuer_admin"} />}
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
      {profile.mailConfigured === false ? (
        <p className="u-alert" role="note">{t("school.email.noMail")}</p>
      ) : (<>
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
      </>)}
    </div>
  );
}

/** Who holds the school's signing key; an admin can move it to this browser (a new key version, non-extractable). */
function SigningKey({ admin }: { admin: boolean }) {
  const { L } = useLang();
  const [school, setSchool] = useState<IssuerSummary | null>(null);
  const [fp, setFp] = useState("");
  const [here, setHere] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function show(s: IssuerSummary) {
    setSchool(s);
    const k = s.signingKey;
    setFp(k ? await keyFingerprint(k.publicKey).catch(() => "") : "");
    setHere(!!k && k.custody === "school" && await hasDeviceKey(s.issuerId, k.publicKey));
  }
  useEffect(() => { api.issuerProfile().then(show, (e) => setErr(errorText(e))); }, []);

  async function hold() {
    if (busy || !school) return;
    if (!window.confirm(L(
      "Krijohet një çelës i ri në këtë shfletues. Çelësi privat nuk mund të eksportohet dhe nuk shkon kurrë te serveri: certifikatat do të lëshohen dhe korrigjohen vetëm nga ky shfletues. Certifikatat e vjetra mbeten të vlefshme. Vazhdo?",
      "A new key is made in this browser. The private key cannot be exported and never reaches the server: certificates can then be issued and corrected only from this browser. Older certificates stay valid. Continue?"))) return;
    setBusy(true);
    setErr("");
    try {
      await show(await api.publishSchoolKey(await createDeviceKey(school.issuerId)));
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const k = school?.signingKey;
  return (
    <section className="u-card u-enter-2" aria-labelledby="sig-key-h">
      <div className="u-section-title"><b id="sig-key-h">{L("Çelësi i nënshkrimit", "Signing key")}</b></div>
      {err && <div className="u-alert err" role="alert">{err}</div>}
      {school && <>
        <div className="u-set-row">
          <div><b><PenLine size={14} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />{L("Kush e mban çelësin", "Who holds the key")}</b><small>{L("Çdo certifikatë nënshkruhet me këtë çelës", "Every certificate is signed with this key")}</small></div>
          <div data-testid="key-custody">
            {!k ? <span className="u-muted">{L("Ende pa çelës: krijohet në lëshimin e parë", "No key yet: made at the first issue")}</span> : <>
              <span className="u-badge grey">{k.custody === "school" ? L("I mbajtur nga shkolla", "Held by the school") : L("I mbajtur nga platforma (pilot)", "Held by the platform (pilot)")}</span>
              <div className="u-muted u-mono" style={{ fontSize: 13, marginTop: 6 }}>v{k.keyVersion}{fp && ` · ${fp}`}</div>
              {k.custody === "school" && <div className={here ? "u-muted" : "u-alert"} style={{ marginTop: 8 }}>{here
                ? L("Çelësi privat është në këtë pajisje.", "The private key is on this device.")
                : L("Çelësi i kësaj shkolle është në një pajisje tjetër.", "This school's key is on another device.")}</div>}
            </>}
          </div>
        </div>
        {admin && !here && <div className="u-set-row">
          <div><b>{L("Mbaje çelësin në këtë pajisje", "Hold the key on this device")}</b><small>{L("Platforma nuk mund të nënshkruajë më në emër të shkollës", "The platform can no longer sign for the school")}</small></div>
          <div><button className="u-btn" type="button" onClick={hold} disabled={busy}>{busy ? <Spinner /> : <KeyRound size={16} aria-hidden />}{L("Mbaje çelësin në këtë pajisje", "Hold the key on this device")}</button></div>
        </div>}
      </>}
    </section>
  );
}
