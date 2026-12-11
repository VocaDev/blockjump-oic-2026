// Shared file (owner: Arianit). Ask for changes in an issue.
// Premium UI: the three fonts load here once (self-hosted by next/font, no request to Google at runtime)
// and are exposed as CSS variables that app/issuer/_ui/ui.css uses.
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Public_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "./_pwa/PwaRegister";

// Public Sans: a civic sans for the interface; Source Serif 4: document-like headings; IBM Plex Mono: codes and hashes only.
const body = Public_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], variable: "--font-serif", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  title: "Ura",
  description: "Certificates anyone can check by QR, recorded on the Compellio Registry.",
  applicationName: "Ura",
  appleWebApp: { capable: true, title: "Ura", statusBarStyle: "default" },
  icons: { icon: [{ url: "/pwa-icon/any-192", type: "image/png" }], apple: [{ url: "/pwa-icon/apple-180" }] },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#1e5c45", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" className={`${body.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}<PwaRegister /></body>
    </html>
  );
}
