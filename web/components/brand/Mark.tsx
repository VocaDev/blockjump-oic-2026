// The Diplomark mark: a bridge arch whose keystone is a verified node (drawn when the product was called "Ura", Albanian for bridge):
// the product bridges the institution that issues a diploma and anyone who needs to trust it.
import { useId } from "react";

export function UraMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  const u = useId().replace(/:/g, "");
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden focusable="false">
      <defs>
        <linearGradient id={`b${u}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b2a6b" />
          <stop offset="1" stopColor="#070b1f" />
        </linearGradient>
        <linearGradient id={`a${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8fb2ff" />
          <stop offset="1" stopColor="#5ce1ff" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#b${u})`} />
      <rect x=".5" y=".5" width="39" height="39" rx="10.5" fill="none" stroke="rgba(255,255,255,.14)" />
      <path d="M9 28.5c0-9 22-9 22 0" fill="none" stroke={`url(#a${u})`} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M7 28.5h26" stroke="rgba(255,255,255,.55)" strokeWidth="2" strokeLinecap="round" />
      <path d="M14.5 28.5v-5.3M25.5 28.5v-5.3" stroke="rgba(255,255,255,.4)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="21.7" r="3.6" fill="#5ce1ff" />
      <circle cx="20" cy="21.7" r="6.4" fill="none" stroke="#5ce1ff" strokeOpacity=".35" strokeWidth="1.2" />
      <path d="m18.4 21.8 1.2 1.2 2.2-2.4" fill="none" stroke="#070b1f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
