// Landing page (public, no login). The content is a client component because of the SQ/EN switch.
import type { Metadata } from "next";
import { Landing } from "./_landing/Landing";
import { APP_NAME } from "@/lib/brand";

// Language-neutral first title; the page sets the Albanian or English one when it loads (Landing.tsx).
export const metadata: Metadata = { title: APP_NAME };

export default function Home() {
  return <Landing />;
}
