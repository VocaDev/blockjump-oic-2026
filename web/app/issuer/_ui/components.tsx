"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { Toaster, toast } from "sonner";
import { Check, Copy, Download, LogOut, Menu, ScanLine, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary, IssuerStatus, Me } from "@/lib/api/types";
import "./ui.css";

export type NavItem = { href: string; label: string; icon?: LucideIcon };

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="u-logo" aria-label="Ura, faqja kryesore">
      <span className="u-logo-mark" aria-hidden><ShieldCheck size={18} /></span>Ura
    </Link>
  );
}

const ROLE_LABEL: Record<Me["role"], string> = {
  issuer_admin: "Admin i institucionit",
  issuer_staff: "Staf i institucionit",
  accreditor: "Akreditori",
  verifier: "Punëdhënësi",
};

export function Shell({ me, nav, children }: { me: Me | null; nav: NavItem[]; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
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
  return (
    <div className="u-shell">
      <a href="#main" className="u-skip">Kalo te përmbajtja</a>
      <aside className={`u-side ${open ? "open" : ""}`} id="u-side" aria-label="Menyja kryesore">
        <div className="u-side-head">
          <Logo href={home} />
          <span className="u-spacer" />
          {open && <button className="u-icon-btn" onClick={() => setOpen(false)} aria-label="Mbyll menynë"><X size={18} aria-hidden /></button>}
        </div>
        {me && (
          <div className="u-side-org">
            <small>{ROLE_LABEL[me.role]}</small>
            <b title={me.orgName}>{me.orgName}</b>
          </div>
        )}
        <nav className="u-side-nav" aria-label="Menyja">
          <div className="u-side-label">Hapësira e punës</div>
          {me && nav.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
              {n.icon && <n.icon size={17} aria-hidden />}{n.label}
            </Link>
          ))}
          <div className="u-side-label">Publike</div>
          <a href="/v"><ScanLine size={17} aria-hidden />Verifiko një certifikatë</a>
        </nav>
        {me && (
          <div className="u-side-foot">
            <span className="u-avatar" aria-hidden>{me.email.slice(0, 2)}</span>
            <span className="u-who"><b>{me.email.split("@")[0]}</b>{me.email}</span>
            <button className="u-icon-btn" aria-label="Dil" title="Dil" onClick={logout}><LogOut size={17} aria-hidden /></button>
          </div>
        )}
      </aside>
      {open && <div className="u-scrim" onClick={() => setOpen(false)} aria-hidden />}
      <div className="u-content">
        <header className="u-mtop">
          <button className="u-icon-btn" onClick={() => setOpen(true)} aria-label="Hap menynë" aria-expanded={open} aria-controls="u-side"><Menu size={18} aria-hidden /></button>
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
  return (
    <div aria-busy="true" aria-label="Duke u ngarkuar">
      <div className="u-skel" style={{ width: 220, height: 26 }} />
      <div className="u-skel" style={{ width: 340, marginBottom: 24 }} />
      <div className="u-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="u-skel block" />)}</div>
      <div className="u-card"><Skeleton rows={5} /></div>
    </div>
  );
}

export function CertStatusBadge({ c }: { c: Pick<CertSummary, "status" | "version"> }) {
  if (c.status === "revoked") return <span className="u-badge red">Revokuar</span>;
  if (c.version > 1) return <span className="u-badge amber">Korrigjuar (v{c.version})</span>;
  return <span className="u-badge green">Aktive</span>;
}

export const ISSUER_STATUS_LABEL: Record<IssuerStatus, string> = {
  accredited: "I akredituar",
  suspended: "I pezulluar",
  withdrawn: "Akreditimi i tërhequr",
};
export function IssuerStatusBadge({ s }: { s: IssuerStatus }) {
  return <span className={`u-badge ${s === "accredited" ? "green" : s === "suspended" ? "amber" : "red"}`}>{ISSUER_STATUS_LABEL[s]}</span>;
}

export function QrImage({ text, size = 180 }: { text: string; size?: number }) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    QRCode.toDataURL(text, { margin: 2, width: size * 2, errorCorrectionLevel: "M" }).then(setSrc, () => setSrc(""));
  }, [text, size]);
  return src ? <img className="u-qr" src={src} alt={`Kodi QR për ${text}`} width={size} height={size} /> : <div className="u-qr" />;
}

export function PdfButton({ cert, className = "u-btn ghost" }: { cert: CertSummary; className?: string }) {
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
            toast.success(`PDF-ja ${cert.code}.pdf u shkarkua`);
          } catch { setErr("PDF-ja nuk u shkarkua. Provoni përsëri."); toast.error("PDF-ja nuk u shkarkua"); }
          finally { setBusy(false); }
        }}
      >
        <Download size={16} aria-hidden />{busy ? "Duke përgatitur…" : "Shkarko PDF"}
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
  return (
    <div aria-busy="true" aria-label="Duke u ngarkuar">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="u-skel" style={{ width: `${90 - (i % 3) * 15}%` }} />)}
    </div>
  );
}

export function CopyButton({ text, label = "Kopjo" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="u-copy"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); toast.success("U kopjua"); setTimeout(() => setDone(false), 1500); }
        catch { toast.error("Nuk u kopjua: zgjidheni tekstin dhe kopjojeni me dorë."); }
      }}
      aria-label={`${label}: ${text}`}
    >
      {done ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />} {done ? "U kopjua" : label}
    </button>
  );
}

/** Sets the browser tab title: "<page> · Ura". */
export function useTitle(t: string) {
  useEffect(() => { document.title = `${t} · Ura`; }, [t]);
}
