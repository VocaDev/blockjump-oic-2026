// Fonts for the public verify pages and the employer area (self-hosted by next/font at build time).
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

export const fontSans = Inter({ subsets: ["latin", "latin-ext"], variable: "--vr-font-sans", display: "swap" });
export const fontDisplay = Space_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--vr-font-display", display: "swap" });
export const fontMono = JetBrains_Mono({ subsets: ["latin"], variable: "--vr-font-mono", display: "swap" });

export const fontVars = `${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`;
