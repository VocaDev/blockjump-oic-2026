// Shared file (owner: Arianit). Ask for changes in an issue.
// Visual identity v3 ("Midnight Registry"): fonts load here once (self-hosted by next/font, no request to Google at runtime).
// Plus Jakarta Sans: interface and display. Source Serif 4: only the diploma document itself. JetBrains Mono: codes and hashes.
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "./_pwa/PwaRegister";

const body = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], variable: "--font-serif", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  title: "Ura",
  description: "Diploma dhe certifikata që kushdo i verifikon me një skanim, të regjistruara në Compellio Registry.",
  applicationName: "Ura",
  appleWebApp: { capable: true, title: "Ura", statusBarStyle: "black-translucent" },
  icons: { icon: [{ url: "/pwa-icon/any-192", type: "image/png" }], apple: [{ url: "/pwa-icon/apple-180" }] },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#070b1f", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" className={`${body.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}<PwaRegister /></body>
    </html>
  );
}
