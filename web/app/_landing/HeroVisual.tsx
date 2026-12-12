"use client";
// Hero illustration: a credential lifted off a network of registry nodes, with the three checks the verify page runs.
// Decorative only (aria-hidden): no hashes, block numbers or ids are drawn, so nothing here can be mistaken for chain data.
import { useEffect, useRef } from "react";
import { BadgeCheck, Blocks, Fingerprint, Landmark } from "lucide-react";
import { useLang } from "../issuer/_ui/lang";

// Deterministic node layout (viewBox 600 x 560).
const NODES: [number, number][] = [
  [60, 90], [170, 40], [300, 70], [430, 30], [550, 100], [110, 210], [240, 180], [380, 160], [520, 230],
  [40, 340], [170, 320], [300, 300], [450, 330], [570, 380], [100, 470], [240, 450], [380, 470], [520, 510],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 6], [2, 7], [3, 7], [4, 8], [5, 6], [6, 7], [7, 8], [5, 9], [5, 10],
  [6, 11], [7, 11], [7, 12], [8, 12], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13], [9, 14], [10, 15], [11, 15], [11, 16], [12, 16], [13, 17], [14, 15], [15, 16], [16, 17],
];
const LIVE = new Set([2, 7, 11, 16, 6]);

export function HeroVisual() {
  const { L } = useLang();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
        el.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
      });
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => { window.removeEventListener("pointermove", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="h-vis" ref={box} aria-hidden>
      <svg className="h-net" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="h-node" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#8deeff" />
            <stop offset="1" stopColor="#3edcff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="h-edge" x1="0" x2="1">
            <stop offset="0" stopColor="#4a6cff" stopOpacity=".15" />
            <stop offset=".5" stopColor="#3edcff" stopOpacity=".5" />
            <stop offset="1" stopColor="#4a6cff" stopOpacity=".15" />
          </linearGradient>
        </defs>
        {EDGES.map(([a, b], i) => (
          <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} className="h-edge" />
        ))}
        {EDGES.filter((_, i) => i % 3 === 0).map(([a, b], i) => (
          <line key={`p${i}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} className="h-pulse" style={{ animationDelay: `${(i * 0.7) % 5}s` }} />
        ))}
        {NODES.map(([x, y], i) => (
          <g key={i}>
            {LIVE.has(i) && <circle cx={x} cy={y} r="22" fill="url(#h-node)" className="h-halo" style={{ animationDelay: `${i * 0.4}s` }} />}
            <circle cx={x} cy={y} r={LIVE.has(i) ? 4.5 : 3} className={LIVE.has(i) ? "h-node live" : "h-node"} />
          </g>
        ))}
      </svg>

      <div className="h-card">
        <div className="h-card-top">
          <span className="crest">DC</span>
          <span><small>{L("Institucioni lëshues", "Issuing institution")}</small><b>Demo College A</b></span>
          <span className="h-ok"><BadgeCheck size={14} />{L("E vlefshme", "Valid")}</span>
        </div>
        <div className="h-card-kind">{L("Kredencial akademik dixhital", "Digital academic credential")}</div>
        <div className="h-card-title">{L("Certifikatë", "Certificate")}</div>
        <div className="h-card-name">Arta K.</div>
        <div className="h-card-prog">Nursing Assistant · Level 4</div>
        <div className="h-card-foot">
          <span className="h-qr">{Array.from({ length: 49 }, (_, i) => <i key={i} className={(i * 7 + (i % 5) * 3) % 4 === 0 || [0, 1, 7, 8, 5, 6, 12, 13, 35, 36, 42, 43].includes(i) ? "on" : ""} />)}</span>
          <span className="h-serial">URA-7K2M-9QXD</span>
          <span className="h-seal"><BadgeCheck size={18} /></span>
        </div>
        <div className="h-scan" />
      </div>

      <div className="h-chip c1"><span className="ic"><Fingerprint size={15} /></span><span><b>{L("Gjurma u rillogarit", "Fingerprint recomputed")}</b><small>SHA-256 · {L("në pajisjen tuaj", "on your device")}</small></span></div>
      <div className="h-chip c2"><span className="ic"><Blocks size={15} /></span><span><b>{L("Përputhet me zinxhirin", "Matches the chain")}</b><small>Compellio Registry</small></span></div>
      <div className="h-chip c3"><span className="ic"><Landmark size={15} /></span><span><b>{L("Akredituar atë ditë", "Accredited that day")}</b><small>{L("statusi i institucionit", "institution status")}</small></span></div>
      <span className="h-tag">{L("Ilustrim me të dhëna demo", "Illustration, demo data")}</span>
    </div>
  );
}
