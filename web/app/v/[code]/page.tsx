// T1/T5 (Tringa): /v/DPM-XXXX-XXXX, the page the QR code opens.
import { CodePage } from "./CodePage";
import { APP_NAME } from "@/lib/brand";
import { normCode } from "@/lib/verify/code";

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  let raw = code;
  try {
    raw = decodeURIComponent(code);
  } catch {
    /* keep it as typed */
  }
  return <CodePage raw={raw} />;
}

// The first title (before the page script sets the translated one) must not be in one language only: code + product name.
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  let raw = code;
  try { raw = decodeURIComponent(code); } catch { /* keep it as typed */ }
  return { title: `${normCode(raw)} · ${APP_NAME}`, robots: { index: false } };
}
