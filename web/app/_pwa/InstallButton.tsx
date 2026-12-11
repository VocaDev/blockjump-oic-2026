"use client";
// "Install the app" button. Shown only when the browser offers installation (Chrome/Edge/Android),
// or as a one-line hint on iPhone Safari, which has no install prompt.
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useLang } from "../issuer/_ui/lang";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallButton() {
  const { L } = useLang();
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    if (standalone) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", () => setEvt(null));
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (evt) {
    return (
      <button type="button" className="u-btn ghost small" onClick={async () => { await evt.prompt(); await evt.userChoice.catch(() => null); setEvt(null); }}>
        <Download size={15} aria-hidden /> {L("Instalo", "Install")}
      </button>
    );
  }
  if (ios) return <span className="u-muted hide-sm">{L("iPhone: Ndaj › Shto në ekranin bazë", "iPhone: Share › Add to Home Screen")}</span>;
  return null;
}
