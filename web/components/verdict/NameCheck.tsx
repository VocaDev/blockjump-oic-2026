"use client";
// "Check the name on the document": the verifier types the printed name; the server answers match / no match
// and nothing else (never the stored name). A mismatch is a separate fact: it does not change the verdict.
import { useState, type FormEvent } from "react";
import { Check, TriangleAlert, UserCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { useI18n } from "@/lib/i18n";

export type NameState = "unchecked" | "match" | "mismatch";

export function NameCheck({ code, onState }: { code: string; onState?: (s: NameState) => void }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<NameState>("unchecked");
  const [err, setErr] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setErr("");
    try {
      const { match } = await api.checkName(code, name);
      const next: NameState = match ? "match" : "mismatch";
      setState(next);
      onState?.(next);
    } catch (x) {
      setState("unchecked");
      onState?.("unchecked");
      setErr(t(x instanceof ApiError && x.status === 429 ? "name.limit" : "name.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="vr-card" data-testid="name-check">
      <h2><UserCheck size={18} aria-hidden /> {t("name.title")}</h2>
      <p className="vr-hint" style={{ marginTop: 0 }}>{t("name.intro")}</p>
      <form className="vr-row" onSubmit={submit} style={{ marginTop: 12 }}>
        <label className="vr-sr" htmlFor="name-check-input">{t("name.label")}</label>
        <input
          id="name-check-input"
          className="vr-input"
          value={name}
          maxLength={200}
          autoComplete="off"
          placeholder={t("name.placeholder")}
          onChange={(e) => {
            setName(e.target.value);
            if (state !== "unchecked") {
              setState("unchecked");
              onState?.("unchecked");
            }
          }}
        />
        <button className="vr-btn ghost small" type="submit" disabled={busy || !name.trim()}>
          {busy ? t("name.checking") : t("name.button")}
        </button>
      </form>
      {state === "match" && (
        <p className="vr-name vr-name-ok" role="status"><Check size={16} strokeWidth={3} aria-hidden /> {t("name.match")}</p>
      )}
      {state === "mismatch" && (
        <p className="vr-name vr-name-bad" role="alert"><TriangleAlert size={16} aria-hidden /> {t("name.mismatch")}</p>
      )}
      {err && <p className="vr-err" role="alert">{err}</p>}
    </section>
  );
}
