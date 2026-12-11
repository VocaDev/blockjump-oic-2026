// PLACEHOLDER owned by Arianit (A1). Replace with the ura repo's layout.tsx.
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "Ura", description: "Certifikata që kushdo i verifikon" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
