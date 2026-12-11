// Landing page (public, no login). The content is a client component because of the SQ/EN switch.
import type { Metadata } from "next";
import { Landing } from "./_landing/Landing";

export const metadata: Metadata = { title: "Ura · Certifikata që kushdo i verifikon" };

export default function Home() {
  return <Landing />;
}
