"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { Toaster, toast } from "sonner";
import { ArrowUpRight, Check, ChevronDown, ChevronRight, Copy, Download, LogOut, Menu, ScanLine, Settings, UserRound, X, type LucideIcon } from "lucide-react";
import { UraMark } from "@/components/brand/Mark";
import { api } from "@/lib/api/client";
import type { CertSummary, IssuerStatus, Me } from "@/lib/api/types";
import { LangToggle, tr, useLang } from "./lang";
import "./ui.css";
import { APP_NAME } from "@/lib/brand";

export type NavItem = { href: string; label: string; icon?: LucideIcon };

export function Logo({ href = "/", dark = false }: { href?: string; dark?: boolean }) {
  const { L } = useLang();
  return (
    <Link href={href} className={`u-logo ${dark ? "dark" : ""}`} aria-label={L(`${APP_NAME}, faqja kryesore`, `${APP_NAME}, home page`)}>
      <UraMark size={34} />{APP_NAME}
    </Link>
  );
}

const initials = (s: string) => s.split(/[\s@.]+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

/** Account menu in the top bar: who is signed in, profile and settings, sign out. */
function UserMenu({ me, settingsHref, onLogout }: { me: Me; settingsHref: string; onLogout: () => void }) {
  const { L } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    window.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", off); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="u-menu" ref={box}>
      <button type="button" className="u-menu-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="u-avatar" aria-hidden>{initials(me.email)}</span>
        <span className="nm">{me.email.split("@")[0]}</span>
        <ChevronDown size={15} aria-hidden />
      </button>
      {open && (
        <div className="u-menu-pop" role="menu">
          <div className="hd"><b>{me.email}</b><span>{me.orgName}</span></div>
          <Link href={settingsHref} role="menuitem" onClick={() => setOpen(false)}><UserRound size={16} aria-hidden />{L("Profili dhe cilësimet", "Profile and settings")}</Link>
          <a href="/v" role="menuitem"><ScanLine size={16} aria-hidden />{L("Verifiko një certifikatë", "Verify a certificate")}</a>
          <button type="button" className="item danger" role="menuitem" onClick={onLogout}><LogOut size={16} aria-hidden />{L("Dil", "Sign out")}</button>
        </div>
      )}
    </div>
  );
}

export function Shell({ me, nav, children, settingsHref }: { me: Me | null; nav: NavItem[]; children: ReactNode; settingsHref?: string }) {
  const path = usePathname();
  const router = useRouter();
  const { L } = useLang();
  const [open, setOpen] = useState(false);
  const home = nav[0]?.href ?? "/";
  const settings = settingsHref ?? `${home}/settings`;
  const active = (href: string) => (href === home ? path === href : path.startsWith(href));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  const logout = async () => { await api.logout().catch(() => {}); router.replace("/login"); };
  const roleLabel: Record<Me["role"], string> = {
    issuer_admin: L("Admin i institucionit", "Institution admin"),
    issuer_staff: L("Staf i institucionit", "Institution staff"),
    accreditor: L("Akreditori", "Accreditor"),
    verifier: L("Punëdhënësi", "Employer"),
  };
  const current = path.startsWith(settings) ? L("Profili dhe cilësimet", "Profile and settings") : [...nav].reverse().find((n) => active(n.href))?.label;
  return (
    <div className="u-shell">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <aside className={`u-side ${open ? "open" : ""}`} id="u-side" aria-label={L("Menyja kryesore", "Main menu")}>
        <div className="u-side-head">
          <Logo href={home} dark />
          <span className="u-spacer" />
          {open && <button className="u-icon-btn" onClick={() => setOpen(false)} aria-label={L("Mbyll menynë", "Close menu")}><X size={18} aria-hidden /></button>}
        </div>
        {me && (
          <div className="u-side-org">
            <span className="u-org-ava" aria-hidden>{initials(me.orgName)}</span>
            <span style={{ minWidth: 0 }}><small>{roleLabel[me.role]}</small><b title={me.orgName}>{me.orgName}</b></span>
          </div>
        )}
        <nav className="u-side-nav" aria-label={L("Menyja", "Menu")}>
          <div className="u-side-label">{L("Hapësira e punës", "Workspace")}</div>
          {me && nav.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
              {n.icon && <n.icon size={18} aria-hidden />}{n.label}
            </Link>
          ))}
          <div className="u-side-label">{L("Llogaria", "Account")}</div>
          {me && <Link href={settings} className={path.startsWith(settings) ? "on" : ""} aria-current={path.startsWith(settings) ? "page" : undefined}><Settings size={18} aria-hidden />{L("Profili dhe cilësimet", "Profile and settings")}</Link>}
          <a href="/v"><ScanLine size={18} aria-hidden />{L("Verifikimi publik", "Public verification")}<ArrowUpRight size={14} className="ext" aria-hidden /></a>
        </nav>
        <div className="u-side-lang"><span>{L("Gjuha", "Language")}</span><LangToggle dark /></div>
        {me && (
          <div className="u-side-foot">
            <span className="u-avatar" aria-hidden>{initials(me.email)}</span>
            <span className="u-who"><b>{me.email.split("@")[0]}</b>{me.email}</span>
            <button className="u-icon-btn" aria-label={L("Dil", "Sign out")} title={L("Dil", "Sign out")} onClick={logout}><LogOut size={17} aria-hidden /></button>
          </div>
        )}
      </aside>
      {open && <div className="u-scrim" onClick={() => setOpen(false)} aria-hidden />}
      <div className="u-content">
        <header className="u-mtop">
          <button className="u-icon-btn bordered u-menu-btn" onClick={() => setOpen(true)} aria-label={L("Hap menynë", "Open menu")} aria-expanded={open} aria-controls="u-side"><Menu size={18} aria-hidden /></button>
          <Logo href={home} />
          <div className="u-crumbs" aria-label={L("Ku jeni", "Where you are")}>
            <span>{me?.orgName ?? APP_NAME}</span>
            {current && <><ChevronRight size={14} aria-hidden /><b>{current}</b></>}
          </div>
          <div className="u-top-actions">
            <LangToggle />
            {me && <UserMenu me={me} settingsHref={settings} onLogout={logout} />}
          </div>
        </header>
        <main className="u-main" id="main" tabIndex={-1} key={path}>{me ? children : <PageSkeleton />}</main>
      </div>
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}

export function PageSkeleton() {
  const { L } = useLang();
  return (
    <div aria-busy="true" aria-label={L("Duke u ngarkuar", "Loading")}>
      <div className="u-skel" style={{ width: 220, height: 26 }} />
      <div className="u-skel" style={{ width: 340, marginBottom: 24 }} />
      <div className="u-skel block" style={{ height: 150, marginBottom: 24, borderRadius: 28 }} /><div className="u-kpis">{[0, 1, 2, 3].map((i) => <div key={i} className="u-skel block" />)}</div>
      <div className="u-card"><Skeleton rows={5} /></div>
    </div>
  );
}

export function CertStatusBadge({ c }: { c: Pick<CertSummary, "status" | "version"> }) {
  const { L } = useLang();
  if (c.status === "revoked") return <span className="u-badge red">{L("Revokuar", "Revoked")}</span>;
  if (c.version > 1) return <span className="u-badge amber">{L("Korrigjuar", "Corrected")} (v{c.version})</span>;
  return <span className="u-badge green">{L("Aktive", "Active")}</span>;
}

/** Albanian labels (kept for code that is not a component). Components use useStatusLabel(). */
export const ISSUER_STATUS_LABEL: Record<IssuerStatus, string> = {
  accredited: "I akredituar",
  suspended: "I pezulluar",
  withdrawn: "Akreditimi i tërhequr",
};
const ISSUER_STATUS_LABEL_EN: Record<IssuerStatus, string> = {
  accredited: "Accredited",
  suspended: "Suspended",
  withdrawn: "Accreditation withdrawn",
};
export function useStatusLabel(): Record<IssuerStatus, string> {
  const { lang } = useLang();
  return lang === "en" ? ISSUER_STATUS_LABEL_EN : ISSUER_STATUS_LABEL;
}
export function IssuerStatusBadge({ s }: { s: IssuerStatus }) {
  const label = useStatusLabel();
  return <span className={`u-badge ${s === "accredited" ? "green" : s === "suspended" ? "amber" : "red"}`}>{label[s]}</span>;
}

export function QrImage({ text, size = 180 }: { text: string; size?: number }) {
  const { L } = useLang();
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    QRCode.toDataURL(text, { margin: 2, width: size * 2, errorCorrectionLevel: "M" }).then(setSrc, () => setSrc(""));
  }, [text, size]);
  return src ? <img className="u-qr" src={src} alt={L(`Kodi QR për ${text}`, `QR code for ${text}`)} width={size} height={size} /> : <div className="u-qr" />;
}

export function PdfButton({ cert, className = "u-btn ghost" }: { cert: CertSummary; className?: string }) {
  const { L } = useLang();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <>
      <button
        className={className}
        disabled={busy}
        onClick={async () => {
          setBusy(true); setErr("");
          try {
            const href = await api.pdfHref(cert);
            const a = document.createElement("a");
            a.href = href; a.download = `${cert.code}.pdf`; a.rel = "noopener";
            document.body.appendChild(a); a.click(); a.remove();
            toast.success(L(`PDF-ja ${cert.code}.pdf u shkarkua`, `Downloaded ${cert.code}.pdf`));
          } catch {
            setErr(L("PDF-ja nuk u shkarkua. Provoni përsëri.", "The PDF did not download. Try again."));
            toast.error(L("PDF-ja nuk u shkarkua", "PDF download failed"));
          } finally { setBusy(false); }
        }}
      >
        <Download size={16} aria-hidden />{busy ? L("Duke përgatitur…", "Preparing…") : L("Shkarko PDF", "Download PDF")}
      </button>
      {err && <span className="u-muted" role="alert">{err}</span>}
    </>
  );
}

export function Dialog({ title, onClose, children, icon, tone }: { title: string; onClose: () => void; children: ReactNode; icon?: ReactNode; tone?: "err" | "warn" }) {
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="u-dialog-back" onClick={onClose}>
      <div className="u-dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {icon && <div className={`u-dialog-ico ${tone ?? ""}`} aria-hidden>{icon}</div>}
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Spinner() { return <span className="u-spinner" aria-hidden />; }

export function Skeleton({ rows = 4 }: { rows?: number }) {
  const { L } = useLang();
  return (
    <div aria-busy="true" aria-label={L("Duke u ngarkuar", "Loading")}>
      {Array.from({ length: rows }, (_, i) => <div key={i} className="u-skel" style={{ width: `${90 - (i % 3) * 15}%` }} />)}
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { L } = useLang();
  const [done, setDone] = useState(false);
  const lbl = label ?? L("Kopjo", "Copy");
  return (
    <button
      type="button"
      className="u-copy"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); toast.success(L("U kopjua", "Copied")); setTimeout(() => setDone(false), 1500); }
        catch { toast.error(L("Nuk u kopjua: zgjidheni tekstin dhe kopjojeni me dorë.", "Could not copy: select the text and copy it by hand.")); }
      }}
      aria-label={`${lbl}: ${text}`}
    >
      {done ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />} {done ? L("U kopjua", "Copied") : lbl}
    </button>
  );
}

/** Sets the browser tab title: "<page> · <app name>". */
export function useTitle(t: string) {
  useEffect(() => { document.title = `${t} · ${APP_NAME}`; }, [t]);
}

export { tr };
