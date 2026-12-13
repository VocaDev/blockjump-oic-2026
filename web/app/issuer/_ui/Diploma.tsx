"use client";
// The digital diploma: an on-screen rendering of the credential from real fields only.
// The issuer views pass a CertSummary; the public verify page passes what the check returned (no holder name there:
// the public record never contains it). The status seal reflects the real status or verdict it is given.
import { useRef, type ReactNode } from "react";
import { BadgeCheck, Clock3, Lock, ShieldAlert, ShieldX } from "lucide-react";
import { QrImage } from "./components";
import { useLang } from "./lang";
import { formatDay } from "@/lib/i18n/dict";

export type DiplomaTone = "ok" | "warn" | "bad" | "pending" | "neutral";

const ICON: Record<DiplomaTone, ReactNode> = {
  ok: <BadgeCheck size={26} aria-hidden />,
  warn: <ShieldAlert size={24} aria-hidden />,
  bad: <ShieldX size={24} aria-hidden />,
  pending: <Clock3 size={24} aria-hidden />,
  neutral: <BadgeCheck size={26} aria-hidden />,
};

const initials = (s: string) => s.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function SealRing({ text }: { text: string }) {
  const t = `${text} • `; // one lap: the ring is ~250 units round, so textLength spreads it evenly
  return (
    <svg className="ring" viewBox="0 0 100 100" aria-hidden>
      <defs><path id="u-seal-path" d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" /></defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(27,32,54,.18)" strokeDasharray="1.5 3" />
      <text fontSize="8.2" fontWeight="700" letterSpacing="2.2" fill="rgba(27,32,54,.55)" fontFamily="var(--font)">
        <textPath href="#u-seal-path" textLength="248" lengthAdjust="spacing">{t}</textPath>
      </text>
    </svg>
  );
}

export function Diploma({ issuerName, holderName, programme, issuedOn, code, verifyUrl, tone = "neutral", statusLabel, stamp, version, interactive = true, footer }: {
  issuerName: string;
  /** null: not public (verify page). */
  holderName: string | null;
  programme?: string;
  issuedOn?: string;
  code: string;
  verifyUrl?: string;
  tone?: DiplomaTone;
  statusLabel: string;
  /** Big diagonal stamp (e.g. REVOKED). */
  stamp?: string;
  version?: number;
  interactive?: boolean;
  footer?: ReactNode;
}) {
  const { L, lang } = useLang();
  const el = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (!interactive || e.pointerType !== "mouse" || !el.current) return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.current.style.setProperty("--tilt-y", `${x * 6}deg`);
    el.current.style.setProperty("--tilt-x", `${-y * 6}deg`);
  };
  const leave = () => { el.current?.style.setProperty("--tilt-x", "0deg"); el.current?.style.setProperty("--tilt-y", "0deg"); };
  return (
    <div className="u-diploma-stage">
      <article ref={el} className="u-diploma" onPointerMove={move} onPointerLeave={leave} aria-label={L(`Diploma dixhitale ${code}`, `Digital diploma ${code}`)}>
        <div className="u-dip-top">
          <div className="u-dip-org">
            <span className="crest" aria-hidden>{initials(issuerName || "U")}</span>
            <span style={{ minWidth: 0 }}><small>{L("Institucioni lëshues", "Issuing institution")}</small><b>{issuerName || "—"}</b></span>
          </div>
          <span className={`u-badge ${tone === "ok" ? "green" : tone === "warn" ? "amber" : tone === "bad" ? "red" : tone === "pending" ? "grey" : "blue"}`}>{statusLabel}</span>
        </div>
        <div className="u-dip-kind">{L("Kredencial akademik dixhital", "Digital academic credential")}</div>
        <div className="u-dip-title">{L("Certifikatë", "Certificate")}</div>
        <div className="u-dip-to">{L("i/e jepet", "awarded to")}</div>
        {holderName !== null
          ? <div className="u-dip-name">{holderName}</div>
          : <div className="u-dip-name private"><Lock size={14} aria-hidden />{L("Emri i mbajtësit nuk është publik", "The holder's name is not public")}</div>}
        <div className="u-dip-rule" aria-hidden />
        {programme && <div className="u-dip-prog">{programme}</div>}
        <div className="u-dip-meta">
          <div><small>{L("Lëshuar më", "Issued on")}</small><b>{issuedOn ? formatDay(lang, issuedOn) : "—"}</b>{/* "2026-12-12" → "12 Dec 2026"; an already formatted date passes through */}</div>
          <div><small>{L("Kodi", "Credential ID")}</small><b className="u-mono">{code}</b></div>
          <div><small>{L("Versioni", "Version")}</small><b>{version ? `v${version}` : "—"}</b></div>
        </div>
        <div className="u-dip-foot">
          <div className="u-dip-qr">
            {verifyUrl ? <QrImage text={verifyUrl} size={96} /> : null}
            <small>{L("Skanoni për ta verifikuar kundrejt zinxhirit", "Scan to verify against the chain")}</small>
          </div>
          <div className={`u-dip-seal ${tone}`} aria-hidden>
            <SealRing text={L("DIPLOMARK · REGJISTRUAR", "DIPLOMARK · REGISTERED")} />
            <span className="core">{ICON[tone]}</span>
          </div>
        </div>
        {stamp && <div className="u-dip-stamp" aria-hidden>{stamp}</div>}
      </article>
      {footer}
    </div>
  );
}

