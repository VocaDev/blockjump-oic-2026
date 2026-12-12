// Shared file (owner: Arianit). Ask for changes in an issue.
// Visual identity v4 (calm, paper and ink): fonts load here once, from files committed in ./fonts (SIL OFL, licences next to them).
// No download at build or run time, so `docker compose up --build` works offline.
// Public Sans (the US government service font, built for forms and official documents): interface and display. Source Serif 4: only the diploma document itself. JetBrains Mono: codes and hashes.
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { APP_NAME } from "@/lib/brand";
import { PwaRegister } from "./_pwa/PwaRegister";

const body = localFont({
  src: [
    { path: "./fonts/PublicSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/PublicSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/PublicSans-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/PublicSans-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});
const serif = localFont({ src: "./fonts/SourceSerif4-Variable.woff2", weight: "200 900", variable: "--font-serif", display: "swap" });
const mono = localFont({
  src: [
    { path: "./fonts/JetBrainsMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/JetBrainsMono-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/JetBrainsMono-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Diploma dhe certifikata që kushdo i verifikon me një skanim, të regjistruara në Compellio Registry.",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "black-translucent" },
  icons: { icon: [{ url: "/pwa-icon/any-192", type: "image/png" }], apple: [{ url: "/pwa-icon/apple-180" }] },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#faf8f3", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" className={`${body.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}<PwaRegister /></body>
    </html>
  );
}
