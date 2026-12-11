// Logo + footer shared by the verify pages and the employer area.
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="vr-logo" aria-label="Ura">
      <span className="vr-mark" aria-hidden>
        <ShieldCheck size={18} strokeWidth={2.4} />
      </span>
      Ura
    </Link>
  );
}

export function Footer({ text }: { text: string }) {
  return (
    <footer className="vr-foot">
      <div className="vr-foot-inner">
        <Lock size={14} aria-hidden />
        <span>{text}</span>
      </div>
    </footer>
  );
}
