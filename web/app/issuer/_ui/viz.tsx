"use client";
// Small data-visualisation pieces in plain SVG (no chart library needed). They only ever draw numbers they are given:
// the dashboards pass counts computed from the API responses, never sample data.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Counts up to `value` once, when it first appears. Respects reduced motion. */
export function CountUp({ value, ms = 900 }: { value: number; ms?: number }) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(value); return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      setN(Math.round(a + (value - a) * e));
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{n}</>;
}

export type KpiTone = "blue" | "ok" | "warn" | "err" | "cyan" | "dark";
const TONE_CLS: Record<KpiTone, string> = { blue: "", ok: "k-ok", warn: "k-warn", err: "k-err", cyan: "k-cyan", dark: "dark" };

/** A KPI tile. With onClick it is a filter button (aria-pressed); without, a static tile. */
export function Kpi({ icon: Icon, label, value, share, tone = "blue", pressed, onClick, disabled, suffix }: {
  icon: LucideIcon; label: string; value: number | null; share?: number; tone?: KpiTone; pressed?: boolean; onClick?: () => void; disabled?: boolean; suffix?: ReactNode;
}) {
  const body = (
    <>
      <span className="ico" aria-hidden><Icon size={17} /></span>
      <span className="n">{value === null ? "–" : <CountUp value={value} />}{suffix}</span>
      <span className="l">{label}</span>
      {share !== undefined && <span className="bar" aria-hidden><span style={{ width: `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%` }} /></span>}
    </>
  );
  if (!onClick) return <div className={`u-kpi static ${TONE_CLS[tone]}`}>{body}</div>;
  return <button type="button" className={`u-kpi ${TONE_CLS[tone]}`} aria-pressed={pressed} onClick={onClick} disabled={disabled}>{body}</button>;
}

/** Vertical bars, one per label. */
export function BarChart({ data, label }: { data: { label: string; value: number }[]; label: string }) {
  const W = 560, H = 190, padB = 26, padT = 22;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = W / Math.max(1, data.length);
  return (
    <svg className="u-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <defs>
        <linearGradient id="u-bar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3edcff" />
          <stop offset="1" stopColor="#2a52f5" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} className="grid" x1="0" x2={W} y1={padT + (H - padB - padT) * (1 - g)} y2={padT + (H - padB - padT) * (1 - g)} />)}
      {data.map((d, i) => {
        const h = ((H - padB - padT) * d.value) / max;
        const x = i * bw + bw * 0.22;
        const w = bw * 0.56;
        const y = H - padB - h;
        return (
          <g key={d.label}>
            <title>{`${d.label}: ${d.value}`}</title>
            <rect className="bar bar-in" x={x} y={y} width={w} height={Math.max(h, d.value ? 2 : 0)} rx={Math.min(6, w / 3)} style={{ animationDelay: `${i * 50}ms` }} />
            {d.value > 0 && <text className="val" x={x + w / 2} y={y - 6} textAnchor="middle">{d.value}</text>}
            <text className="axis" x={x + w / 2} y={H - 8} textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Ring chart with a total in the middle and a legend. */
export function Donut({ parts, total, centerLabel, label }: { parts: { label: string; value: number; color: string }[]; total: number; centerLabel: string; label: string }) {
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="u-donut-wrap">
      <svg className="u-donut" viewBox="0 0 140 140" role="img" aria-label={label}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line-2)" strokeWidth="14" />
        {total > 0 && parts.map((p) => {
          const len = (p.value / total) * C;
          const el = <circle key={p.label} className="seg" cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${Math.max(0, len - (p.value ? 2 : 0))} ${C}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)" strokeLinecap="butt" />;
          acc += len;
          return el;
        })}
        <text className="c-n" x="70" y="72" textAnchor="middle">{total}</text>
        <text className="c-l" x="70" y="90" textAnchor="middle">{centerLabel}</text>
      </svg>
      <ul className="u-legend">
        {parts.map((p) => <li key={p.label}><i style={{ background: p.color }} />{p.label}<b>{p.value}</b></li>)}
      </ul>
    </div>
  );
}
