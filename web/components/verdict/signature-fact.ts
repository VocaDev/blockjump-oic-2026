// The fifth fact, "Signed by the school": built from what the engine returned (r.signature).
// valid = green, invalid = red, older record without a key = grey ("not signed", verdict unchanged).
import type { VerifyOutcome } from "@/lib/verify/types";
import { isFileOnly } from "./labels";

type T = (key: string, params?: Record<string, string | number | undefined>) => string;
export type SigTone = "green" | "red" | "grey";

/** null = no certificate, or the record failed another check (the caller shows "not available"). */
export function signatureFact(r: VerifyOutcome, t: T): { tone: SigTone; state: string; detail: string } | null {
  const s = r.signature;
  if (!s) return null;
  const sigNote = r.notes.find((n) => n.key === "sig_invalid" || n.key === "sig_missing");
  // the record itself failed another check: like the other facts, this one is then not available
  if (r.verdict === "forged" && !sigNote && !isFileOnly(r)) return null;
  // custody is a neutral fact, never a colour: it only says who held the key that signed
  const custody = s.custody ? ` · ${t(`custody.${s.custody}`)}` : "";
  if (s.state === "valid")
    return { tone: "green", state: t("f4.sig.valid"), detail: t("f4.sig.valid.d", { v: s.keyVersion, fp: s.fingerprint ?? "—" }) + custody };
  if (s.state === "invalid") return { tone: "red", state: t("f4.sig.invalid"), detail: sigNote ? t(`note.${sigNote.key}`, sigNote.params) : "" };
  return { tone: "grey", state: t("f4.sig.unsigned"), detail: t("f4.sig.unsigned.d") };
}
