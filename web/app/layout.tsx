// Shared file (owner: Arianit). Ask for changes in an issue.
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ura",
  description: "Certificates anyone can check by QR, recorded on the Compellio Registry.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
