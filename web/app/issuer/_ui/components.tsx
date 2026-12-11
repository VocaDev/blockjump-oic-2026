"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { api } from "@/lib/api/client";
import type { CertSummary, IssuerStatus, Me } from "@/lib/api/types";
import "./ui.css";

export type NavItem = { href: string; label: string };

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
            <button className="u-btn ghost small" onClick={async () => { await api.logout().catch(() => {}); router.replace("/login"); }}>
              Dil
            </button>
          )}
        </div>
      </header>
      {me && nav.length > 1 && (
        <nav className="u-nav" aria-label="Menyja">
          <div className="u-nav-inner">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={active(n.href) ? "on" : ""}>{n.label}</Link>
            ))}
          </div>
        </nav>
      )}
      <main className="u-main">{me ? children : <p className="u-muted">Duke u ngarkuar…</p>}</main>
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
          } catch { setErr("PDF-ja nuk u shkarkua. Provoni përsëri."); }
          finally { setBusy(false); }
        }}
      >
        {busy ? "Duke përgatitur…" : "Shkarko PDF"}
      </button>
      {err && <span className="u-muted" role="alert">{err}</span>}
    </>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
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
