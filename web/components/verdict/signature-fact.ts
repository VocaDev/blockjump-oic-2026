// The fifth fact, "Signed by the school": built from what the engine returned (r.signature).
// valid = green, invalid = red, older record without a key = grey ("not signed", verdict unchanged).
import type { VerifyOutcome } from "@/lib/verify/types";

type T = (key: string, params?: Record<string, string | number | undefined>) => string;
export type SigTone = "green" | "red" | "grey";

export function signatureFact(r: VerifyOutcome, t: T): { tone: SigTone; state: string; detail: string } | null {
  const s = r.signature;
  if (!s) return null;
  if (s.state === "valid")
    return { tone: "green", state: t("f4.sig.valid"), detail: t("f4.sig.valid.d", { v: s.keyVersion, fp: s.fingerprint ?? "—" }) };
  if (s.state === "invalid") {
    const note = r.notes.find((n) => n.key === "sig_invalid" || n.key === "sig_missing");
    return { tone: "red", state: t("f4.sig.invalid"), detail: note ? t(`note.${note.key}`, note.params) : "" };
  }
  return { tone: "grey", state: t("f4.sig.unsigned"), detail: t("f4.sig.unsigned.d") };
}
