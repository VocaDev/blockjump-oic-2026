// Landing page (public, no login). The content is a client component because of the SQ/EN switch.
import type { Metadata } from "next";
import { Landing } from "./_landing/Landing";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `${APP_NAME} · Certifikata që kushdo i verifikon` };

export default function Home() {
  return <Landing />;
}
