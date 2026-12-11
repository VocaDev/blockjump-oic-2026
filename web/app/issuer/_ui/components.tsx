"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { Toaster, toast } from "sonner";
import { Check, Copy, Download, LogOut, Menu, ScanLine, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary, IssuerStatus, Me } from "@/lib/api/types";
import { LangToggle, tr, useLang } from "./lang";
import "./ui.css";

export type NavItem = { href: string; label: string; icon?: LucideIcon };

export function Logo({ href = "/" }: { href?: string }) {
  const { L } = useLang();
  return (
    <Link href={href} className="u-logo" aria-label={L("Ura, faqja kryesore", "Ura, home page")}>
      <span className="u-logo-mark" aria-hidden><ShieldCheck size={18} /></span>Ura
    </Link>
  );
}

export function Shell({ me, nav, children }: { me: Me | null; nav: NavItem[]; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { L } = useLang();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/issuer" || href === "/accreditor" ? path === href : path.startsWith(href));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  const home = nav[0]?.href ?? "/";
  const logout = async () => { await api.logout().catch(() => {}); router.replace("/login"); };
  const roleLabel: Record<Me["role"], string> = {
    issuer_admin: L("Admin i institucionit", "Institution admin"),
    issuer_staff: L("Staf i institucionit", "Institution staff"),
    accreditor: L("Akreditori", "Accreditor"),
    verifier: L("Punëdhënësi", "Employer"),
  };
  return (
    <div className="u-shell">
      <a href="#main" className="u-skip">{L("Kalo te përmbajtja", "Skip to content")}</a>
      <aside className={`u-side ${open ? "open" : ""}`} id="u-side" aria-label={L("Menyja kryesore", "Main menu")}>
        <div className="u-side-head">
          <Logo href={home} />
          <span className="u-spacer" />
          {open && <button className="u-icon-btn" onClick={() => setOpen(false)} aria-label={L("Mbyll menynë", "Close menu")}><X size={18} aria-hidden /></button>}
        </div>
        {me && (
          <div className="u-side-org">
            <small>{roleLabel[me.role]}</small>
            <b title={me.orgName}>{me.orgName}</b>
          </div>
        )}
        <nav className="u-side-nav" aria-label={L("Menyja", "Menu")}>
          <div className="u-side-label">{L("Hapësira e punës", "Workspace")}</div>
          {me && nav.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
              {n.icon && <n.icon size={17} aria-hidden />}{n.label}
            </Link>
          ))}
          <div className="u-side-label">{L("Publike", "Public")}</div>
          <a href="/v"><ScanLine size={17} aria-hidden />{L("Verifiko një certifikatë", "Verify a certificate")}</a>
        </nav>
        <div className="u-side-lang"><LangToggle dark /></div>
        {me && (
          <div className="u-side-foot">
            <span className="u-avatar" aria-hidden>{me.email.slice(0, 2)}</span>
            <span className="u-who"><b>{me.email.split("@")[0]}</b>{me.email}</span>
            <button className="u-icon-btn" aria-label={L("Dil", "Log out")} title={L("Dil", "Log out")} onClick={logout}><LogOut size={17} aria-hidden /></button>
          </div>
        )}
      </aside>
      {open && <div className="u-scrim" onClick={() => setOpen(false)} aria-hidden />}
      <div className="u-content">
        <header className="u-mtop">
          <button className="u-icon-btn" onClick={() => setOpen(true)} aria-label={L("Hap menynë", "Open menu")} aria-expanded={open} aria-controls="u-side"><Menu size={18} aria-hidden /></button>
          <Logo href={home} />
          {me && <span className="u-org">{me.orgName}</span>}
        </header>
        <main className="u-main" id="main" tabIndex={-1}>{me ? children : <PageSkeleton />}</main>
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
      <div className="u-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="u-skel block" />)}</div>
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

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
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

/** Sets the browser tab title: "<page> · Ura". */
export function useTitle(t: string) {
  useEffect(() => { document.title = `${t} · Ura`; }, [t]);
}

export { tr };
