"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { Toaster, toast } from "sonner";
import { Check, Copy, Download, LogOut, type LucideIcon } from "lucide-react";
import { api } from "@/lib/api/client";
import type { CertSummary, IssuerStatus, Me } from "@/lib/api/types";
import "./ui.css";

export type NavItem = { href: string; label: string; icon?: LucideIcon };

export function Shell({ me, nav, children }: { me: Me | null; nav: NavItem[]; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const active = (href: string) => (href === "/issuer" || href === "/accreditor" ? path === href : path.startsWith(href));
  return (
    <div className="u-shell">
      <header className="u-top">
        <div className="u-top-inner">
          <Link href={nav[0]?.href ?? "/"} className="u-logo">Ura</Link>
          {me && <span className="u-org">{me.orgName}</span>}
          <span className="u-spacer" />
          {me && <span className="u-who">{me.email}</span>}
          {me && (
            <button className="u-btn ghost small" aria-label="Dil" onClick={async () => { await api.logout().catch(() => {}); router.replace("/login"); }}>
              <LogOut size={15} aria-hidden /> Dil
            </button>
          )}
        </div>
      </header>
      {me && nav.length > 1 && (
        <nav className="u-nav" aria-label="Menyja">
          <div className="u-nav-inner">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""} aria-current={active(n.href) ? "page" : undefined}>
                {n.icon && <n.icon size={16} aria-hidden style={{ verticalAlign: "-3px", marginRight: 6 }} />}{n.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <main className="u-main" id="main">{me ? children : <Skeleton rows={5} />}</main>
      <Toaster position="top-center" richColors closeButton />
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
