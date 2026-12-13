// T1/T5 (Tringa): /v/DPM-XXXX-XXXX, the page the QR code opens.
import { CodePage } from "./CodePage";
import { APP_NAME } from "@/lib/brand";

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

export const metadata = { title: `Verifikimi · ${APP_NAME}`, robots: { index: false } };
